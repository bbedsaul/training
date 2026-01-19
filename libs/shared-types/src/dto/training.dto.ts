import { TrainingStatus, TaskType, QuestionType } from '../enums/status.enum';

// Training DTOs
export interface CreateTrainingDto {
  title: string;
  description?: string;
}

export interface UpdateTrainingDto {
  title?: string;
  description?: string;
  settings?: Record<string, unknown>;
}

export interface TrainingFilterDto {
  status?: TrainingStatus;
  search?: string;
  page?: number;
  limit?: number;
  sort_by?: 'created_at' | 'updated_at' | 'title';
  sort_order?: 'asc' | 'desc';
}

// Module DTOs
export interface CreateModuleDto {
  title: string;
  description?: string;
}

export interface UpdateModuleDto {
  title?: string;
  description?: string;
}

export interface ReorderModulesDto {
  module_ids: string[];
}

// Sticky DTOs
export interface CreateStickyDto {
  title: string;
  description?: string;
}

export interface UpdateStickyDto {
  title?: string;
  description?: string;
}

export interface ReorderStickiesDto {
  sticky_ids: string[];
}

// Task DTOs
export interface CreateTaskDto {
  title: string;
  type: TaskType;
  content: Record<string, unknown>;
}

export interface UpdateTaskDto {
  title?: string;
  content?: Record<string, unknown>;
}

export interface ReorderTasksDto {
  task_ids: string[];
}

// Question DTOs
export interface CreateQuestionDto {
  type: QuestionType;
  prompt: string;
  options?: { id: string; text: string }[];
  correct_answer: unknown;
  feedback?: string;
  points?: number;
}

export interface UpdateQuestionDto {
  prompt?: string;
  options?: { id: string; text: string }[];
  correct_answer?: unknown;
  feedback?: string;
  points?: number;
}
