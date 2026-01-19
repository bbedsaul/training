'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';

export interface Training {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  status: 'draft' | 'in_review' | 'approved' | 'published' | 'archived';
  createdAt: string;
  updatedAt: string;
}

export interface TrainingWithModules extends Training {
  modules: Module[];
}

export interface Module {
  id: string;
  trainingId: string;
  title: string;
  description: string;
  orderIndex: number;
  stickies: Sticky[];
}

export interface Sticky {
  id: string;
  moduleId: string;
  title: string;
  description: string;
  orderIndex: number;
  tasks: Task[];
}

export interface Task {
  id: string;
  stickyId: string;
  title: string;
  type: 'video' | 'document' | 'assessment';
  content: Record<string, unknown>;
  orderIndex: number;
}

export interface CreateTrainingDto {
  title: string;
  description?: string;
}

export interface UpdateTrainingDto {
  title?: string;
  description?: string;
  status?: Training['status'];
}

interface TrainingFilters {
  status?: Training['status'];
  search?: string;
}

interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export function useTrainings(filters?: TrainingFilters) {
  return useQuery({
    queryKey: ['trainings', filters],
    queryFn: async () => {
      const response = await apiClient.get<PaginatedResponse<Training> | Training[]>(
        '/api/v1/trainings',
        { params: filters as Record<string, string> }
      );
      // Handle both paginated response and plain array
      if (Array.isArray(response)) {
        return response;
      }
      return response.data;
    },
  });
}

export function useTraining(id: string) {
  return useQuery({
    queryKey: ['training', id],
    queryFn: () => apiClient.get<TrainingWithModules>(`/api/v1/trainings/${id}`, {
      params: { include: 'modules' },
    }),
    enabled: !!id,
  });
}

export function useCreateTraining() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTrainingDto) =>
      apiClient.post<Training>('/api/v1/trainings', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trainings'] });
    },
  });
}

export function useUpdateTraining() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTrainingDto }) =>
      apiClient.patch<Training>(`/api/v1/trainings/${id}`, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['trainings'] });
      queryClient.invalidateQueries({ queryKey: ['training', id] });
    },
  });
}

export function useDeleteTraining() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      apiClient.delete<{ message: string }>(`/api/v1/trainings/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trainings'] });
    },
  });
}

export function useCloneTraining() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      apiClient.post<Training>(`/api/v1/trainings/${id}/clone`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trainings'] });
    },
  });
}
