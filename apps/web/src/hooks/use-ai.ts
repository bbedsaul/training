'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';

export type SuggestionAction = 'suggest' | 'expand' | 'rewrite' | 'summarize';

export interface SuggestionRequest {
  action: SuggestionAction;
  field: string;
  currentValue?: string;
  context?: Record<string, unknown>;
  tone?: string;
}

export interface SuggestionResponse {
  suggestion: string;
  field: string;
  action: SuggestionAction;
  timestamp: string;
}

export type GenerationJobType = 'full_training' | 'module_content' | 'questions';
export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface CreateGenerationJobDto {
  type: GenerationJobType;
  prompt: string;
  context?: string;
  trainingId?: string;
  moduleId?: string;
  taskId?: string;
}

export interface GenerateQuestionsDto {
  taskId: string;
  topic: string;
  content?: string;
  count: number;
  types: string[];
}

export interface GenerationJobResponse {
  jobId: string;
  type: GenerationJobType;
  status: JobStatus;
  createdAt: string;
  progress?: number;
  result?: unknown;
  error?: string;
}

export function useAISuggestion() {
  return useMutation({
    mutationFn: (data: SuggestionRequest) =>
      apiClient.post<SuggestionResponse>('/api/v1/ai/suggestions', data),
  });
}

export function useCreateGenerationJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateGenerationJobDto) =>
      apiClient.post<GenerationJobResponse>('/api/v1/ai/generation/jobs', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['generation-jobs'] });
    },
  });
}

export function useGenerateQuestions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: GenerateQuestionsDto) =>
      apiClient.post<GenerationJobResponse>('/api/v1/ai/generation/questions', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['generation-jobs'] });
    },
  });
}

export function useGenerationJobs() {
  return useQuery({
    queryKey: ['generation-jobs'],
    queryFn: () => apiClient.get<GenerationJobResponse[]>('/api/v1/ai/generation/jobs'),
    refetchInterval: (query) => {
      const jobs = query.state.data;
      const hasActiveJobs = jobs?.some(
        (job) => job.status === 'pending' || job.status === 'processing'
      );
      return hasActiveJobs ? 2000 : false;
    },
  });
}

export function useGenerationJobStatus(jobId: string) {
  return useQuery({
    queryKey: ['generation-job', jobId],
    queryFn: () =>
      apiClient.get<GenerationJobResponse>(`/api/v1/ai/generation/jobs/${jobId}`),
    enabled: !!jobId,
    refetchInterval: (query) => {
      const job = query.state.data;
      if (job?.status === 'completed' || job?.status === 'failed') {
        return false;
      }
      return 1000;
    },
  });
}

export function useCancelGenerationJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (jobId: string) =>
      apiClient.delete<{ message: string }>(`/api/v1/ai/generation/jobs/${jobId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['generation-jobs'] });
    },
  });
}
