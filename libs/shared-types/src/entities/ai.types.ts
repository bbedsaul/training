import { JobStatus } from '../enums/status.enum';

export interface AIJob {
  id: string;
  user_id: string;
  type: AIJobType;
  status: JobStatus;
  input: AIJobInput;
  output: AIJobOutput | null;
  error: string | null;
  progress: number;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
}

export type AIJobType = 'training_generation' | 'question_generation' | 'content_generation';

export type AIJobInput =
  | TrainingGenerationInput
  | QuestionGenerationInput
  | ContentGenerationInput;

export type AIJobOutput =
  | TrainingGenerationOutput
  | QuestionGenerationOutput
  | ContentGenerationOutput;

export interface TrainingGenerationInput {
  prompt: string;
  knowledge_source_ids?: string[];
}

export interface TrainingGenerationOutput {
  title: string;
  description: string;
  modules: GeneratedModule[];
}

export interface GeneratedModule {
  title: string;
  description: string;
  stickies: GeneratedSticky[];
}

export interface GeneratedSticky {
  title: string;
  description: string;
  tasks: GeneratedTask[];
}

export interface GeneratedTask {
  title: string;
  type: string;
  content: Record<string, unknown>;
}

export interface QuestionGenerationInput {
  task_id: string;
  question_types: string[];
  count: number;
  difficulty: 'easy' | 'medium' | 'hard';
  content?: string;
}

export interface QuestionGenerationOutput {
  questions: GeneratedQuestion[];
}

export interface GeneratedQuestion {
  type: string;
  prompt: string;
  options?: { id: string; text: string }[];
  correct_answer: unknown;
  feedback: string;
  points: number;
}

export interface ContentGenerationInput {
  action: 'generate' | 'expand' | 'rewrite' | 'summarize';
  context: AIContext;
  existing_content?: string;
  custom_prompt?: string;
}

export interface ContentGenerationOutput {
  content: string;
  word_count: number;
}

export interface AIContext {
  training_title?: string;
  training_description?: string;
  module_title?: string;
  sticky_title?: string;
  existing_content?: string;
  knowledge_sources?: string[];
  content_type?: string;
}

export interface AISuggestion {
  id: string;
  text: string;
}

export interface AISuggestionRequest {
  field_type: AIFieldType;
  context: AIContext;
  current_value?: string;
  count?: number;
}

export type AIFieldType =
  | 'training_title'
  | 'training_description'
  | 'module_title'
  | 'module_description'
  | 'sticky_title'
  | 'sticky_description'
  | 'task_title'
  | 'task_content'
  | 'question_prompt'
  | 'answer_option'
  | 'feedback';
