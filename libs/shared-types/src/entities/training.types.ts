import { TrainingStatus, TaskType } from '../enums/status.enum';
import { QuestionOption } from './assessment.types';

export interface Training {
  id: string;
  title: string;
  description: string | null;
  status: TrainingStatus;
  owner_id: string;
  settings: TrainingSettings | null;
  created_at: string;
  updated_at: string;
}

export interface TrainingSettings {
  passingScore?: number;
  allowRetries?: boolean;
  maxRetries?: number;
  showFeedback?: boolean;
}

export interface TrainingWithModules extends Training {
  modules: Module[];
}

export interface Module {
  id: string;
  training_id: string;
  title: string;
  description: string | null;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface ModuleWithStickies extends Module {
  stickies: Sticky[];
}

export interface Sticky {
  id: string;
  module_id: string;
  title: string;
  description: string | null;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface StickyWithTasks extends Sticky {
  tasks: Task[];
}

export interface Task {
  id: string;
  sticky_id: string;
  title: string;
  type: TaskType;
  content: TaskContent;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface TaskWithQuestions extends Task {
  questions?: AssessmentQuestion[];
}

export type TaskContent =
  | VideoTaskContent
  | DocumentTaskContent
  | AudioTaskContent
  | EmbedTaskContent
  | AssessmentTaskContent;

export interface VideoTaskContent {
  url: string;
  platform?: 'youtube' | 'vimeo' | 'other';
  duration?: number;
  thumbnail_url?: string;
}

export interface DocumentTaskContent {
  body: string;
  format?: 'markdown' | 'html';
}

export interface AudioTaskContent {
  url: string;
  duration?: number;
}

export interface EmbedTaskContent {
  url: string;
  embed_code?: string;
}

export interface AssessmentTaskContent {
  passing_score: number;
  retry_limit: number | null;
  weighted_scoring: boolean;
  shuffle_questions: boolean;
}

export interface AssessmentQuestion {
  id: string;
  task_id: string;
  type: string;
  prompt: string;
  options: QuestionOption[] | null;
  correct_answer: unknown;
  feedback: string | null;
  points: number;
  order_index: number;
  created_at: string;
}

// QuestionOption is imported from assessment.types.ts
