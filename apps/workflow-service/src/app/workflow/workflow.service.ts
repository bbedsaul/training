import {
  Injectable,
  Logger,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import {
  TrainingStatus,
  WorkflowAction,
  WorkflowTransitionDto,
  WorkflowHistoryDto,
  WorkflowStateDto,
} from './dto/workflow.dto';

interface WorkflowHistoryEntity {
  id: string;
  training_id: string;
  from_status: TrainingStatus;
  to_status: TrainingStatus;
  action: WorkflowAction;
  performed_by: string;
  comment: string | null;
  created_at: string;
}

@Injectable()
export class WorkflowService {
  private readonly logger = new Logger(WorkflowService.name);

  // Define valid transitions for each action
  private readonly actionTransitions: Record<
    WorkflowAction,
    { from: TrainingStatus[]; to: TrainingStatus }
  > = {
    [WorkflowAction.SUBMIT_FOR_REVIEW]: {
      from: [TrainingStatus.DRAFT],
      to: TrainingStatus.IN_REVIEW,
    },
    [WorkflowAction.APPROVE]: {
      from: [TrainingStatus.IN_REVIEW],
      to: TrainingStatus.APPROVED,
    },
    [WorkflowAction.REJECT]: {
      from: [TrainingStatus.IN_REVIEW],
      to: TrainingStatus.DRAFT,
    },
    [WorkflowAction.PUBLISH]: {
      from: [TrainingStatus.APPROVED],
      to: TrainingStatus.PUBLISHED,
    },
    [WorkflowAction.ARCHIVE]: {
      from: [TrainingStatus.PUBLISHED],
      to: TrainingStatus.ARCHIVED,
    },
    [WorkflowAction.RESTORE]: {
      from: [TrainingStatus.ARCHIVED],
      to: TrainingStatus.DRAFT,
    },
  };

  constructor(@Inject('SUPABASE_CLIENT') private supabase: SupabaseClient) {}

  async getWorkflowState(
    trainingId: string,
    userId: string
  ): Promise<WorkflowStateDto> {
    const training = await this.verifyTrainingAccess(trainingId, userId);
    const currentStatus = training.status as TrainingStatus;

    const availableActions = this.getAvailableActions(currentStatus);
    const lastTransition = await this.getLastTransition(trainingId);

    return {
      trainingId,
      currentStatus,
      availableActions,
      lastTransition: lastTransition || undefined,
    };
  }

  async transition(
    userId: string,
    dto: WorkflowTransitionDto
  ): Promise<WorkflowStateDto> {
    const training = await this.verifyTrainingAccess(dto.trainingId, userId);
    const currentStatus = training.status as TrainingStatus;

    // Validate the transition
    const transition = this.actionTransitions[dto.action];
    if (!transition) {
      throw new BadRequestException(`Unknown action: ${dto.action}`);
    }

    if (!transition.from.includes(currentStatus)) {
      throw new BadRequestException(
        `Cannot perform ${dto.action} when training is in ${currentStatus} status`
      );
    }

    // Update training status
    const { error: updateError } = await this.supabase
      .from('trainings')
      .update({
        status: transition.to,
        updated_at: new Date().toISOString(),
      })
      .eq('id', dto.trainingId);

    if (updateError) throw updateError;

    // Record the transition in history
    const { error: historyError } = await this.supabase
      .from('workflow_history')
      .insert({
        training_id: dto.trainingId,
        from_status: currentStatus,
        to_status: transition.to,
        action: dto.action,
        performed_by: userId,
        comment: dto.comment || null,
      });

    if (historyError) throw historyError;

    this.logger.log(
      `Training ${dto.trainingId} transitioned from ${currentStatus} to ${transition.to} by user ${userId}`
    );

    return this.getWorkflowState(dto.trainingId, userId);
  }

  async submitForReview(
    trainingId: string,
    userId: string,
    comment?: string
  ): Promise<WorkflowStateDto> {
    return this.transition(userId, {
      trainingId,
      action: WorkflowAction.SUBMIT_FOR_REVIEW,
      comment,
    });
  }

  async approve(
    trainingId: string,
    userId: string,
    comment?: string
  ): Promise<WorkflowStateDto> {
    return this.transition(userId, {
      trainingId,
      action: WorkflowAction.APPROVE,
      comment,
    });
  }

  async reject(
    trainingId: string,
    userId: string,
    comment?: string
  ): Promise<WorkflowStateDto> {
    return this.transition(userId, {
      trainingId,
      action: WorkflowAction.REJECT,
      comment,
    });
  }

  async publish(
    trainingId: string,
    userId: string,
    comment?: string
  ): Promise<WorkflowStateDto> {
    return this.transition(userId, {
      trainingId,
      action: WorkflowAction.PUBLISH,
      comment,
    });
  }

  async archive(
    trainingId: string,
    userId: string,
    comment?: string
  ): Promise<WorkflowStateDto> {
    return this.transition(userId, {
      trainingId,
      action: WorkflowAction.ARCHIVE,
      comment,
    });
  }

  async getHistory(
    trainingId: string,
    userId: string
  ): Promise<WorkflowHistoryDto[]> {
    await this.verifyTrainingAccess(trainingId, userId);

    const { data, error } = await this.supabase
      .from('workflow_history')
      .select('*')
      .eq('training_id', trainingId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []).map(this.mapHistoryToDto);
  }

  private getAvailableActions(status: TrainingStatus): WorkflowAction[] {
    const actions: WorkflowAction[] = [];

    for (const [action, transition] of Object.entries(this.actionTransitions)) {
      if (transition.from.includes(status)) {
        actions.push(action as WorkflowAction);
      }
    }

    return actions;
  }

  private async getLastTransition(
    trainingId: string
  ): Promise<WorkflowHistoryDto | null> {
    const { data, error } = await this.supabase
      .from('workflow_history')
      .select('*')
      .eq('training_id', trainingId)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error || !data) return null;
    return this.mapHistoryToDto(data);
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

    // Check if user is owner or collaborator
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

  private mapHistoryToDto(entity: WorkflowHistoryEntity): WorkflowHistoryDto {
    return {
      id: entity.id,
      trainingId: entity.training_id,
      fromStatus: entity.from_status,
      toStatus: entity.to_status,
      action: entity.action,
      performedBy: entity.performed_by,
      comment: entity.comment || undefined,
      createdAt: entity.created_at,
    };
  }
}
