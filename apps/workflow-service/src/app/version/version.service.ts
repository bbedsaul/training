import {
  Injectable,
  Logger,
  NotFoundException,
  ForbiddenException,
  Inject,
} from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import {
  CreateVersionDto,
  VersionResponseDto,
  TrainingSnapshot,
} from './dto/version.dto';

interface VersionEntity {
  id: string;
  training_id: string;
  version_number: number;
  description: string | null;
  snapshot: TrainingSnapshot;
  created_by: string;
  created_at: string;
}

@Injectable()
export class VersionService {
  private readonly logger = new Logger(VersionService.name);

  constructor(@Inject('SUPABASE_CLIENT') private supabase: SupabaseClient) {}

  async findAll(trainingId: string, userId: string): Promise<VersionResponseDto[]> {
    await this.verifyTrainingAccess(trainingId, userId);

    const { data, error } = await this.supabase
      .from('training_versions')
      .select('*')
      .eq('training_id', trainingId)
      .order('version_number', { ascending: false });

    if (error) throw error;
    return (data || []).map(this.mapToResponse);
  }

  async findById(
    versionId: string,
    userId: string
  ): Promise<VersionResponseDto> {
    const { data, error } = await this.supabase
      .from('training_versions')
      .select('*')
      .eq('id', versionId)
      .single();

    if (error || !data) {
      throw new NotFoundException(`Version with ID ${versionId} not found`);
    }

    await this.verifyTrainingAccess(data.training_id, userId);
    return this.mapToResponse(data);
  }

  async createSnapshot(
    userId: string,
    dto: CreateVersionDto
  ): Promise<VersionResponseDto> {
    await this.verifyTrainingAccess(dto.trainingId, userId);

    // Get the next version number
    const { data: latestVersion } = await this.supabase
      .from('training_versions')
      .select('version_number')
      .eq('training_id', dto.trainingId)
      .order('version_number', { ascending: false })
      .limit(1)
      .single();

    const nextVersionNumber = (latestVersion?.version_number || 0) + 1;

    // Create snapshot of current training state
    const snapshot = await this.createTrainingSnapshot(dto.trainingId);

    const { data, error } = await this.supabase
      .from('training_versions')
      .insert({
        training_id: dto.trainingId,
        version_number: nextVersionNumber,
        description: dto.description || `Version ${nextVersionNumber}`,
        snapshot,
        created_by: userId,
      })
      .select()
      .single();

    if (error) throw error;

    this.logger.log(
      `Created version ${nextVersionNumber} for training: ${dto.trainingId}`
    );

    return this.mapToResponse(data);
  }

  async restore(
    versionId: string,
    userId: string
  ): Promise<{ trainingId: string; restoredFromVersion: number }> {
    const version = await this.findById(versionId, userId);
    const training = await this.verifyTrainingAccess(version.trainingId, userId);

    // Only allow restoring to draft trainings
    if (training.status !== 'draft') {
      throw new ForbiddenException(
        'Can only restore versions to trainings in draft status'
      );
    }

    const snapshot = version.snapshot;

    // Delete existing modules (cascades to stickies, tasks, questions)
    await this.supabase
      .from('modules')
      .delete()
      .eq('training_id', version.trainingId);

    // Update training basic info
    await this.supabase
      .from('trainings')
      .update({
        title: snapshot.training.title,
        description: snapshot.training.description,
        updated_at: new Date().toISOString(),
      })
      .eq('id', version.trainingId);

    // Recreate modules, stickies, tasks, and questions from snapshot
    for (const moduleSnapshot of snapshot.modules) {
      const { data: module } = await this.supabase
        .from('modules')
        .insert({
          training_id: version.trainingId,
          title: moduleSnapshot.title,
          description: moduleSnapshot.description,
          order_index: moduleSnapshot.orderIndex,
        })
        .select()
        .single();

      if (!module) continue;

      for (const stickySnapshot of moduleSnapshot.stickies) {
        const { data: sticky } = await this.supabase
          .from('stickies')
          .insert({
            module_id: module.id,
            title: stickySnapshot.title,
            description: stickySnapshot.description,
            order_index: stickySnapshot.orderIndex,
          })
          .select()
          .single();

        if (!sticky) continue;

        for (const taskSnapshot of stickySnapshot.tasks) {
          const { data: task } = await this.supabase
            .from('tasks')
            .insert({
              sticky_id: sticky.id,
              title: taskSnapshot.title,
              type: taskSnapshot.type,
              content: taskSnapshot.content,
              order_index: taskSnapshot.orderIndex,
            })
            .select()
            .single();

          if (!task || !taskSnapshot.questions) continue;

          for (const questionSnapshot of taskSnapshot.questions) {
            await this.supabase.from('assessment_questions').insert({
              task_id: task.id,
              type: questionSnapshot.type,
              prompt: questionSnapshot.prompt,
              options: questionSnapshot.options,
              correct_answer: questionSnapshot.correctAnswer,
              feedback: questionSnapshot.feedback,
              points: questionSnapshot.points,
              order_index: questionSnapshot.orderIndex,
            });
          }
        }
      }
    }

    this.logger.log(
      `Restored training ${version.trainingId} from version ${version.versionNumber}`
    );

    return {
      trainingId: version.trainingId,
      restoredFromVersion: version.versionNumber,
    };
  }

  private async createTrainingSnapshot(
    trainingId: string
  ): Promise<TrainingSnapshot> {
    // Fetch training with all nested data
    const { data: training, error: trainingError } = await this.supabase
      .from('trainings')
      .select('id, title, description, status')
      .eq('id', trainingId)
      .single();

    if (trainingError || !training) {
      throw new NotFoundException(`Training ${trainingId} not found`);
    }

    const { data: modules } = await this.supabase
      .from('modules')
      .select('*')
      .eq('training_id', trainingId)
      .order('order_index');

    const modulesWithContent = await Promise.all(
      (modules || []).map(async (module) => {
        const { data: stickies } = await this.supabase
          .from('stickies')
          .select('*')
          .eq('module_id', module.id)
          .order('order_index');

        const stickiesWithTasks = await Promise.all(
          (stickies || []).map(async (sticky) => {
            const { data: tasks } = await this.supabase
              .from('tasks')
              .select('*')
              .eq('sticky_id', sticky.id)
              .order('order_index');

            const tasksWithQuestions = await Promise.all(
              (tasks || []).map(async (task) => {
                const { data: questions } = await this.supabase
                  .from('assessment_questions')
                  .select('*')
                  .eq('task_id', task.id)
                  .order('order_index');

                return {
                  id: task.id,
                  title: task.title,
                  type: task.type,
                  content: task.content,
                  orderIndex: task.order_index,
                  questions: (questions || []).map((q) => ({
                    id: q.id,
                    type: q.type,
                    prompt: q.prompt,
                    options: q.options,
                    correctAnswer: q.correct_answer,
                    feedback: q.feedback,
                    points: q.points,
                    orderIndex: q.order_index,
                  })),
                };
              })
            );

            return {
              id: sticky.id,
              title: sticky.title,
              description: sticky.description,
              orderIndex: sticky.order_index,
              tasks: tasksWithQuestions,
            };
          })
        );

        return {
          id: module.id,
          title: module.title,
          description: module.description,
          orderIndex: module.order_index,
          stickies: stickiesWithTasks,
        };
      })
    );

    return {
      training: {
        id: training.id,
        title: training.title,
        description: training.description,
        status: training.status,
      },
      modules: modulesWithContent,
    };
  }

  private async verifyTrainingAccess(
    trainingId: string,
    userId: string
  ): Promise<{ id: string; status: string; owner_id: string }> {
    const { data, error } = await this.supabase
      .from('trainings')
      .select('id, status, owner_id')
      .eq('id', trainingId)
      .single();

    if (error || !data) {
      throw new NotFoundException(`Training with ID ${trainingId} not found`);
    }

    if (data.owner_id !== userId) {
      const { data: collaborator } = await this.supabase
        .from('collaborators')
        .select('id')
        .eq('training_id', trainingId)
        .eq('user_id', userId)
        .single();

      if (!collaborator) {
        throw new ForbiddenException('Access denied');
      }
    }

    return data;
  }

  private mapToResponse(entity: VersionEntity): VersionResponseDto {
    return {
      id: entity.id,
      trainingId: entity.training_id,
      versionNumber: entity.version_number,
      description: entity.description || undefined,
      snapshot: entity.snapshot,
      createdBy: entity.created_by,
      createdAt: entity.created_at,
    };
  }
}
