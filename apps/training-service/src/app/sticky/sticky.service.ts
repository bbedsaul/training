import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Inject,
} from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { CreateStickyDto, UpdateStickyDto } from './dto/sticky.dto';

export interface StickyEntity {
  id: string;
  module_id: string;
  title: string;
  description: string | null;
  order_index: number;
  created_at: string;
  updated_at: string;
}

@Injectable()
export class StickyService {
  constructor(@Inject('SUPABASE_CLIENT') private supabase: SupabaseClient) {}

  async findByModuleId(moduleId: string, userId: string): Promise<StickyEntity[]> {
    await this.verifyModuleAccess(moduleId, userId);

    const { data, error } = await this.supabase
      .from('stickies')
      .select('*')
      .eq('module_id', moduleId)
      .order('order_index', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  async findById(id: string, userId: string): Promise<StickyEntity> {
    const { data, error } = await this.supabase
      .from('stickies')
      .select('*, modules!inner(training_id, trainings!inner(owner_id))')
      .eq('id', id)
      .single();

    if (error || !data) {
      throw new NotFoundException(`Sticky with ID ${id} not found`);
    }

    const nestedData = data as StickyEntity & {
      modules: { trainings: { owner_id: string } };
    };
    if (nestedData.modules.trainings.owner_id !== userId) {
      throw new ForbiddenException('Access denied');
    }

    const { modules, ...sticky } = data as StickyEntity & { modules: unknown };
    return sticky;
  }

  async create(userId: string, dto: CreateStickyDto): Promise<StickyEntity> {
    await this.verifyModuleAccess(dto.moduleId, userId);

    let orderIndex = dto.orderIndex;
    if (orderIndex === undefined) {
      const { data: existing } = await this.supabase
        .from('stickies')
        .select('order_index')
        .eq('module_id', dto.moduleId)
        .order('order_index', { ascending: false })
        .limit(1);

      orderIndex = existing?.[0]?.order_index !== undefined
        ? existing[0].order_index + 1
        : 0;
    }

    const { data, error } = await this.supabase
      .from('stickies')
      .insert({
        module_id: dto.moduleId,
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
    dto: UpdateStickyDto
  ): Promise<StickyEntity> {
    await this.findById(id, userId);

    const updates: Record<string, unknown> = {};
    if (dto.title !== undefined) updates['title'] = dto.title;
    if (dto.description !== undefined) updates['description'] = dto.description;
    if (dto.orderIndex !== undefined) updates['order_index'] = dto.orderIndex;

    const { data, error } = await this.supabase
      .from('stickies')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async delete(id: string, userId: string): Promise<void> {
    await this.findById(id, userId);

    const { error } = await this.supabase.from('stickies').delete().eq('id', id);

    if (error) throw error;
  }

  async reorder(
    moduleId: string,
    userId: string,
    stickyIds: string[]
  ): Promise<StickyEntity[]> {
    await this.verifyModuleAccess(moduleId, userId);

    const updates = stickyIds.map((id, index) =>
      this.supabase
        .from('stickies')
        .update({ order_index: index })
        .eq('id', id)
        .eq('module_id', moduleId)
    );

    await Promise.all(updates);

    return this.findByModuleId(moduleId, userId);
  }

  private async verifyModuleAccess(moduleId: string, userId: string): Promise<void> {
    const { data, error } = await this.supabase
      .from('modules')
      .select('id, trainings!inner(owner_id)')
      .eq('id', moduleId)
      .single();

    if (error || !data) {
      throw new ForbiddenException('Module not found or access denied');
    }

    if ((data as unknown as { trainings: { owner_id: string } }).trainings.owner_id !== userId) {
      throw new ForbiddenException('Access denied');
    }
  }
}
