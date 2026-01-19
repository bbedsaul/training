import { Injectable, Inject } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import {
  Training,
  TrainingWithModules,
  TrainingSettings,
  TrainingStatus,
} from './entities/training.entity';
import { TrainingFilterDto, PaginatedResponse } from './dto/training.dto';

@Injectable()
export class TrainingRepository {
  private readonly tableName = 'trainings';

  constructor(@Inject('SUPABASE_CLIENT') private supabase: SupabaseClient) {}

  async findAll(
    ownerId: string,
    filters: TrainingFilterDto
  ): Promise<PaginatedResponse<Training>> {
    const { status, search, page = 1, limit = 20, sortBy, sortOrder } = filters;
    const offset = (page - 1) * limit;

    let query = this.supabase
      .from(this.tableName)
      .select('*', { count: 'exact' })
      .eq('owner_id', ownerId);

    if (status) {
      query = query.eq('status', status);
    }

    if (search) {
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
    }

    query = query
      .order(sortBy || 'updated_at', { ascending: sortOrder === 'asc' })
      .range(offset, offset + limit - 1);

    const { data, error, count } = await query;

    if (error) {
      throw error;
    }

    return {
      data: data || [],
      meta: {
        total: count || 0,
        page,
        limit,
        totalPages: Math.ceil((count || 0) / limit),
      },
    };
  }

  async findById(id: string, ownerId: string): Promise<Training | null> {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .select('*')
      .eq('id', id)
      .eq('owner_id', ownerId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw error;
    }

    return data;
  }

  async findByIdWithModules(
    id: string,
    ownerId: string
  ): Promise<TrainingWithModules | null> {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .select(
        `
        *,
        modules:modules(
          *,
          stickies:stickies(
            *,
            tasks:tasks(*)
          )
        )
      `
      )
      .eq('id', id)
      .eq('owner_id', ownerId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw error;
    }

    // Sort nested data by order_index
    if (data?.modules) {
      data.modules.sort(
        (a: { order_index: number }, b: { order_index: number }) =>
          a.order_index - b.order_index
      );
      data.modules.forEach(
        (module: { stickies?: { order_index: number; tasks?: { order_index: number }[] }[] }) => {
          if (module.stickies) {
            module.stickies.sort((a, b) => a.order_index - b.order_index);
            module.stickies.forEach((sticky) => {
              if (sticky.tasks) {
                sticky.tasks.sort((a, b) => a.order_index - b.order_index);
              }
            });
          }
        }
      );
    }

    return data;
  }

  async create(
    ownerId: string,
    title: string,
    description?: string,
    settings?: TrainingSettings
  ): Promise<Training> {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .insert({
        owner_id: ownerId,
        title,
        description: description || null,
        status: 'draft' as TrainingStatus,
        settings: settings || {},
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  async update(
    id: string,
    ownerId: string,
    updates: Partial<{
      title: string;
      description: string;
      status: TrainingStatus;
      settings: TrainingSettings;
    }>
  ): Promise<Training> {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .update(updates)
      .eq('id', id)
      .eq('owner_id', ownerId)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  async delete(id: string, ownerId: string): Promise<void> {
    const { error } = await this.supabase
      .from(this.tableName)
      .delete()
      .eq('id', id)
      .eq('owner_id', ownerId);

    if (error) {
      throw error;
    }
  }

  async clone(
    id: string,
    ownerId: string,
    newTitle: string
  ): Promise<Training> {
    // Get the original training with all nested data
    const original = await this.findByIdWithModules(id, ownerId);
    if (!original) {
      throw new Error('Training not found');
    }

    // Create the new training
    const newTraining = await this.create(
      ownerId,
      newTitle,
      original.description || undefined,
      original.settings || undefined
    );

    // Clone modules, stickies, and tasks
    if (original.modules) {
      for (const module of original.modules) {
        const { data: newModule, error: moduleError } = await this.supabase
          .from('modules')
          .insert({
            training_id: newTraining.id,
            title: module.title,
            description: module.description,
            order_index: module.order_index,
          })
          .select()
          .single();

        if (moduleError) throw moduleError;

        if (module.stickies) {
          for (const sticky of module.stickies) {
            const { data: newSticky, error: stickyError } = await this.supabase
              .from('stickies')
              .insert({
                module_id: newModule.id,
                title: sticky.title,
                description: sticky.description,
                order_index: sticky.order_index,
              })
              .select()
              .single();

            if (stickyError) throw stickyError;

            if (sticky.tasks) {
              for (const task of sticky.tasks) {
                const { error: taskError } = await this.supabase
                  .from('tasks')
                  .insert({
                    sticky_id: newSticky.id,
                    title: task.title,
                    type: task.type,
                    content: task.content,
                    order_index: task.order_index,
                  });

                if (taskError) throw taskError;
              }
            }
          }
        }
      }
    }

    return newTraining;
  }
}
