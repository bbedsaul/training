import { AIFieldType, AIContext } from '../entities/ai.types';
import { QuestionType } from '../enums/status.enum';

export interface SuggestionRequestDto {
  field_type: AIFieldType;
  context: AIContext;
  current_value?: string;
  count?: number;
}

export interface TrainingGenerationRequestDto {
  prompt: string;
  knowledge_source_ids?: string[];
}

export interface QuestionGenerationRequestDto {
  task_id: string;
  question_types: QuestionType[];
  count: number;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface ContentGenerationRequestDto {
  action: 'generate' | 'expand' | 'rewrite' | 'summarize';
  context: AIContext;
  existing_content?: string;
  custom_prompt?: string;
  tone?: 'professional' | 'casual' | 'academic';
  length?: 'short' | 'medium' | 'long';
}
