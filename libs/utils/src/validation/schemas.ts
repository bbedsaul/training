import { z } from 'zod';

// Training schemas
export const createTrainingSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
  description: z.string().max(2000, 'Description too long').optional(),
});

export const updateTrainingSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional(),
  settings: z.record(z.string(), z.unknown()).optional(),
});

// Module schemas
export const createModuleSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
  description: z.string().max(1000).optional(),
});

export const updateModuleSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional(),
});

// Sticky schemas
export const createStickySchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
  description: z.string().max(1000).optional(),
});

export const updateStickySchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional(),
});

// Task schemas
export const taskTypeSchema = z.enum([
  'video',
  'document',
  'audio',
  'embed',
  'assessment',
]);

export const createTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
  type: taskTypeSchema,
  content: z.record(z.string(), z.unknown()),
});

export const updateTaskSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  content: z.record(z.string(), z.unknown()).optional(),
});

// Question schemas
export const questionTypeSchema = z.enum([
  'multiple_choice',
  'true_false',
  'fill_in_blank',
  'matching',
  'ordering',
  'short_answer',
]);

export const createQuestionSchema = z.object({
  type: questionTypeSchema,
  prompt: z.string().min(1, 'Prompt is required').max(1000),
  options: z
    .array(
      z.object({
        id: z.string(),
        text: z.string(),
      })
    )
    .optional(),
  correct_answer: z.unknown(),
  feedback: z.string().max(500).optional(),
  points: z.number().min(0).max(100).default(10),
});

// AI schemas
export const suggestionRequestSchema = z.object({
  field_type: z.string(),
  context: z.record(z.string(), z.unknown()),
  current_value: z.string().optional(),
  count: z.number().min(1).max(10).default(3),
});

export const trainingGenerationRequestSchema = z.object({
  prompt: z.string().min(10, 'Prompt must be at least 10 characters').max(5000),
  knowledge_source_ids: z.array(z.string().uuid()).optional(),
});

// Auth schemas
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  display_name: z.string().min(2).max(100).optional(),
});

// Export types
export type CreateTrainingInput = z.infer<typeof createTrainingSchema>;
export type UpdateTrainingInput = z.infer<typeof updateTrainingSchema>;
export type CreateModuleInput = z.infer<typeof createModuleSchema>;
export type UpdateModuleInput = z.infer<typeof updateModuleSchema>;
export type CreateStickyInput = z.infer<typeof createStickySchema>;
export type UpdateStickyInput = z.infer<typeof updateStickySchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type CreateQuestionInput = z.infer<typeof createQuestionSchema>;
export type SuggestionRequestInput = z.infer<typeof suggestionRequestSchema>;
export type TrainingGenerationRequestInput = z.infer<
  typeof trainingGenerationRequestSchema
>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
