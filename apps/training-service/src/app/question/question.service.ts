import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import {
  CreateQuestionDto,
  UpdateQuestionDto,
  QuestionType,
  QuestionOptionDto,
} from './dto/question.dto';

export interface QuestionEntity {
  id: string;
  task_id: string;
  type: QuestionType;
  prompt: string;
  options: QuestionOptionDto[] | null;
  correct_answer: unknown;
  feedback: string | null;
  points: number;
  order_index: number;
  created_at: string;
}

@Injectable()
export class QuestionService {
  constructor(@Inject('SUPABASE_CLIENT') private supabase: SupabaseClient) {}

  async findByTaskId(taskId: string, userId: string): Promise<QuestionEntity[]> {
    await this.verifyTaskAccess(taskId, userId);

    const { data, error } = await this.supabase
      .from('assessment_questions')
      .select('*')
      .eq('task_id', taskId)
      .order('order_index', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  async findById(id: string, userId: string): Promise<QuestionEntity> {
    const { data, error } = await this.supabase
      .from('assessment_questions')
      .select(
        '*, tasks!inner(sticky_id, stickies!inner(module_id, modules!inner(training_id, trainings!inner(owner_id))))'
      )
      .eq('id', id)
      .single();

    if (error || !data) {
      throw new NotFoundException(`Question with ID ${id} not found`);
    }

    const nestedData = data as QuestionEntity & {
      tasks: { stickies: { modules: { trainings: { owner_id: string } } } };
    };
    if (nestedData.tasks.stickies.modules.trainings.owner_id !== userId) {
      throw new ForbiddenException('Access denied');
    }

    const { tasks, ...question } = data as QuestionEntity & { tasks: unknown };
    return question;
  }

  async create(userId: string, dto: CreateQuestionDto): Promise<QuestionEntity> {
    // Verify task is an assessment
    const taskCheck = await this.verifyTaskAccess(dto.taskId, userId);
    if (taskCheck.type !== 'assessment') {
      throw new BadRequestException('Questions can only be added to assessment tasks');
    }

    let orderIndex = dto.orderIndex;
    if (orderIndex === undefined) {
      const { data: existing } = await this.supabase
        .from('assessment_questions')
        .select('order_index')
        .eq('task_id', dto.taskId)
        .order('order_index', { ascending: false })
        .limit(1);

      orderIndex = existing?.[0]?.order_index !== undefined
        ? existing[0].order_index + 1
        : 0;
    }

    const { data, error } = await this.supabase
      .from('assessment_questions')
      .insert({
        task_id: dto.taskId,
        type: dto.type,
        prompt: dto.prompt,
        options: dto.options || null,
        correct_answer: dto.correctAnswer,
        feedback: dto.feedback || null,
        points: dto.points || 10,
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
    dto: UpdateQuestionDto
  ): Promise<QuestionEntity> {
    await this.findById(id, userId);

    const updates: Record<string, unknown> = {};
    if (dto.type !== undefined) updates['type'] = dto.type;
    if (dto.prompt !== undefined) updates['prompt'] = dto.prompt;
    if (dto.options !== undefined) updates['options'] = dto.options;
    if (dto.correctAnswer !== undefined) updates['correct_answer'] = dto.correctAnswer;
    if (dto.feedback !== undefined) updates['feedback'] = dto.feedback;
    if (dto.points !== undefined) updates['points'] = dto.points;
    if (dto.orderIndex !== undefined) updates['order_index'] = dto.orderIndex;

    const { data, error } = await this.supabase
      .from('assessment_questions')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async delete(id: string, userId: string): Promise<void> {
    await this.findById(id, userId);

    const { error } = await this.supabase
      .from('assessment_questions')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  async reorder(
    taskId: string,
    userId: string,
    questionIds: string[]
  ): Promise<QuestionEntity[]> {
    await this.verifyTaskAccess(taskId, userId);

    const updates = questionIds.map((id, index) =>
      this.supabase
        .from('assessment_questions')
        .update({ order_index: index })
        .eq('id', id)
        .eq('task_id', taskId)
    );

    await Promise.all(updates);

    return this.findByTaskId(taskId, userId);
  }

  private async verifyTaskAccess(
    taskId: string,
    userId: string
  ): Promise<{ type: string }> {
    const { data, error } = await this.supabase
      .from('tasks')
      .select(
        'id, type, stickies!inner(module_id, modules!inner(training_id, trainings!inner(owner_id)))'
      )
      .eq('id', taskId)
      .single();

    if (error || !data) {
      throw new ForbiddenException('Task not found or access denied');
    }

    if (
      (data as unknown as { stickies: { modules: { trainings: { owner_id: string } } } }).stickies
        .modules.trainings.owner_id !== userId
    ) {
      throw new ForbiddenException('Access denied');
    }

    return { type: (data as { type: string }).type };
  }
}
