import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  IsEnum,
} from 'class-validator';

export enum TrainingStatus {
  DRAFT = 'draft',
  IN_REVIEW = 'in_review',
  APPROVED = 'approved',
  PUBLISHED = 'published',
  ARCHIVED = 'archived',
}

export enum WorkflowAction {
  SUBMIT_FOR_REVIEW = 'submit_for_review',
  APPROVE = 'approve',
  REJECT = 'reject',
  PUBLISH = 'publish',
  ARCHIVE = 'archive',
  RESTORE = 'restore',
}

export class WorkflowTransitionDto {
  @IsUUID()
  trainingId!: string;

  @IsEnum(WorkflowAction)
  action!: WorkflowAction;

  @IsString()
  @IsOptional()
  comment?: string;
}

export class WorkflowHistoryDto {
  id!: string;
  trainingId!: string;
  fromStatus!: TrainingStatus;
  toStatus!: TrainingStatus;
  action!: WorkflowAction;
  performedBy!: string;
  comment?: string;
  createdAt!: string;
}

export class WorkflowStateDto {
  trainingId!: string;
  currentStatus!: TrainingStatus;
  availableActions!: WorkflowAction[];
  lastTransition?: WorkflowHistoryDto;
}
