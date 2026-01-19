import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Inject,
} from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { CreateModuleDto, UpdateModuleDto } from './dto/module.dto';

export interface ModuleEntity {
  id: string;
  training_id: string;
  title: string;
  description: string | null;
  order_index: number;
  created_at: string;
  updated_at: string;
}

@Injectable()
export class ModuleService {
  constructor(@Inject('SUPABASE_CLIENT') private supabase: SupabaseClient) {}

  async findByTrainingId(
    trainingId: string,
    userId: string
  ): Promise<ModuleEntity[]> {
    // Verify user owns the training
    await this.verifyTrainingOwnership(trainingId, userId);

    const { data, error } = await this.supabase
      .from('modules')
      .select('*')
      .eq('training_id', trainingId)
      .order('order_index', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  async findById(id: string, userId: string): Promise<ModuleEntity> {
    const { data, error } = await this.supabase
      .from('modules')
      .select('*, trainings!inner(owner_id)')
      .eq('id', id)
      .single();

    if (error || !data) {
      throw new NotFoundException(`Module with ID ${id} not found`);
    }

    if ((data as { trainings: { owner_id: string } }).trainings.owner_id !== userId) {
      throw new ForbiddenException('Access denied');
    }

    const { trainings, ...module } = data as ModuleEntity & { trainings: unknown };
    return module;
  }

  async create(userId: string, dto: CreateModuleDto): Promise<ModuleEntity> {
    await this.verifyTrainingOwnership(dto.trainingId, userId);

    // Get max order_index
    let orderIndex = dto.orderIndex;
    if (orderIndex === undefined) {
      const { data: existing } = await this.supabase
        .from('modules')
        .select('order_index')
        .eq('training_id', dto.trainingId)
        .order('order_index', { ascending: false })
        .limit(1);

      orderIndex = existing?.[0]?.order_index !== undefined
        ? existing[0].order_index + 1
        : 0;
    }

    const { data, error } = await this.supabase
      .from('modules')
      .insert({
        training_id: dto.trainingId,
        title: dto.title,
        description: dto.description || null,
        order_index: orderIndex,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async update(
    id: string,
    userId: string,
    dto: UpdateModuleDto
  ): Promise<ModuleEntity> {
    await this.findById(id, userId); // Verify access

    const updates: Record<string, unknown> = {};
    if (dto.title !== undefined) updates['title'] = dto.title;
    if (dto.description !== undefined) updates['description'] = dto.description;
    if (dto.orderIndex !== undefined) updates['order_index'] = dto.orderIndex;

    const { data, error } = await this.supabase
      .from('modules')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async delete(id: string, userId: string): Promise<void> {
    await this.findById(id, userId); // Verify access

    const { error } = await this.supabase.from('modules').delete().eq('id', id);

    if (error) throw error;
  }

  async reorder(
    trainingId: string,
    userId: string,
    moduleIds: string[]
  ): Promise<ModuleEntity[]> {
    await this.verifyTrainingOwnership(trainingId, userId);

    // Update order_index for each module
    const updates = moduleIds.map((id, index) =>
      this.supabase
        .from('modules')
        .update({ order_index: index })
        .eq('id', id)
        .eq('training_id', trainingId)
    );

    await Promise.all(updates);

    return this.findByTrainingId(trainingId, userId);
  }

  private async verifyTrainingOwnership(
    trainingId: string,
    userId: string
  ): Promise<void> {
    const { data, error } = await this.supabase
      .from('trainings')
      .select('id')
      .eq('id', trainingId)
      .eq('owner_id', userId)
      .single();

    if (error || !data) {
      throw new ForbiddenException('Training not found or access denied');
    }
  }
}
