import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Inject,
} from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { CreateTaskDto, UpdateTaskDto, TaskType } from './dto/task.dto';

export interface TaskEntity {
  id: string;
  sticky_id: string;
  title: string;
  type: TaskType;
  content: Record<string, unknown>;
  order_index: number;
  created_at: string;
  updated_at: string;
}

@Injectable()
export class TaskService {
  constructor(@Inject('SUPABASE_CLIENT') private supabase: SupabaseClient) {}

  async findByStickyId(stickyId: string, userId: string): Promise<TaskEntity[]> {
    await this.verifyStickyAccess(stickyId, userId);

    const { data, error } = await this.supabase
      .from('tasks')
      .select('*')
      .eq('sticky_id', stickyId)
      .order('order_index', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  async findById(id: string, userId: string): Promise<TaskEntity> {
    const { data, error } = await this.supabase
      .from('tasks')
      .select(
        '*, stickies!inner(module_id, modules!inner(training_id, trainings!inner(owner_id)))'
      )
      .eq('id', id)
      .single();

    if (error || !data) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }

    const nestedData = data as TaskEntity & {
      stickies: { modules: { trainings: { owner_id: string } } };
    };
    if (nestedData.stickies.modules.trainings.owner_id !== userId) {
      throw new ForbiddenException('Access denied');
    }

    const { stickies, ...task } = data as TaskEntity & { stickies: unknown };
    return task;
  }

  async create(userId: string, dto: CreateTaskDto): Promise<TaskEntity> {
    await this.verifyStickyAccess(dto.stickyId, userId);

    let orderIndex = dto.orderIndex;
    if (orderIndex === undefined) {
      const { data: existing } = await this.supabase
        .from('tasks')
        .select('order_index')
        .eq('sticky_id', dto.stickyId)
        .order('order_index', { ascending: false })
        .limit(1);

      orderIndex = existing?.[0]?.order_index !== undefined
        ? existing[0].order_index + 1
        : 0;
    }

    const { data, error } = await this.supabase
      .from('tasks')
      .insert({
        sticky_id: dto.stickyId,
        title: dto.title,
        type: dto.type,
        content: dto.content,
        order_index: orderIndex,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async update(id: string, userId: string, dto: UpdateTaskDto): Promise<TaskEntity> {
    await this.findById(id, userId);

    const updates: Record<string, unknown> = {};
    if (dto.title !== undefined) updates['title'] = dto.title;
    if (dto.type !== undefined) updates['type'] = dto.type;
    if (dto.content !== undefined) updates['content'] = dto.content;
    if (dto.orderIndex !== undefined) updates['order_index'] = dto.orderIndex;

    const { data, error } = await this.supabase
      .from('tasks')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async delete(id: string, userId: string): Promise<void> {
    await this.findById(id, userId);

    const { error } = await this.supabase.from('tasks').delete().eq('id', id);

    if (error) throw error;
  }

  async reorder(
    stickyId: string,
    userId: string,
    taskIds: string[]
  ): Promise<TaskEntity[]> {
    await this.verifyStickyAccess(stickyId, userId);

    const updates = taskIds.map((id, index) =>
      this.supabase
        .from('tasks')
        .update({ order_index: index })
        .eq('id', id)
        .eq('sticky_id', stickyId)
    );

    await Promise.all(updates);

    return this.findByStickyId(stickyId, userId);
  }

  private async verifyStickyAccess(stickyId: string, userId: string): Promise<void> {
    const { data, error } = await this.supabase
      .from('stickies')
      .select('id, modules!inner(training_id, trainings!inner(owner_id))')
      .eq('id', stickyId)
      .single();

    if (error || !data) {
      throw new ForbiddenException('Sticky not found or access denied');
    }

    if (
      (data as unknown as { modules: { trainings: { owner_id: string } } }).modules.trainings
        .owner_id !== userId
    ) {
      throw new ForbiddenException('Access denied');
    }
  }
}
