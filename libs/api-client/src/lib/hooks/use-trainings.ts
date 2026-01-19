import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchApi, apiClient } from '../axios-client';
import type {
  Training,
  CreateTrainingDto,
  UpdateTrainingDto,
} from '@training-tools/shared-types';

// Query keys
export const trainingKeys = {
  all: ['trainings'] as const,
  lists: () => [...trainingKeys.all, 'list'] as const,
  list: (filters: Record<string, unknown>) =>
    [...trainingKeys.lists(), filters] as const,
  details: () => [...trainingKeys.all, 'detail'] as const,
  detail: (id: string) => [...trainingKeys.details(), id] as const,
};

// Fetch all trainings
export function useTrainings(filters?: { status?: string }) {
  return useQuery({
    queryKey: trainingKeys.list(filters ?? {}),
    queryFn: () =>
      fetchApi<Training[]>('/trainings', {
        params: filters,
      }),
  });
}

// Fetch single training
export function useTraining(id: string) {
  return useQuery({
    queryKey: trainingKeys.detail(id),
    queryFn: () => fetchApi<Training>(`/trainings/${id}`),
    enabled: !!id,
  });
}

// Create training
export function useCreateTraining() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTrainingDto) =>
      apiClient.post<Training>('/trainings', data).then((res) => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: trainingKeys.lists() });
    },
  });
}

// Update training
export function useUpdateTraining() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTrainingDto }) =>
      apiClient.patch<Training>(`/trainings/${id}`, data).then((res) => res.data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: trainingKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: trainingKeys.lists() });
    },
  });
}

// Delete training
export function useDeleteTraining() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`/trainings/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: trainingKeys.lists() });
    },
  });
}
