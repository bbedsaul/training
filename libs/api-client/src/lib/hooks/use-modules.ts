import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchApi, apiClient } from '../axios-client';
import type { Module } from '@training-tools/shared-types';

export const moduleKeys = {
  all: ['modules'] as const,
  lists: () => [...moduleKeys.all, 'list'] as const,
  listByTraining: (trainingId: string) =>
    [...moduleKeys.lists(), { trainingId }] as const,
  details: () => [...moduleKeys.all, 'detail'] as const,
  detail: (id: string) => [...moduleKeys.details(), id] as const,
};

export function useModules(trainingId: string) {
  return useQuery({
    queryKey: moduleKeys.listByTraining(trainingId),
    queryFn: () =>
      fetchApi<Module[]>(`/trainings/${trainingId}/modules`),
    enabled: !!trainingId,
  });
}

export function useModule(id: string) {
  return useQuery({
    queryKey: moduleKeys.detail(id),
    queryFn: () => fetchApi<Module>(`/modules/${id}`),
    enabled: !!id,
  });
}

export function useCreateModule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      trainingId,
      data,
    }: {
      trainingId: string;
      data: { title: string; description?: string };
    }) =>
      apiClient
        .post<Module>(`/trainings/${trainingId}/modules`, data)
        .then((res) => res.data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: moduleKeys.listByTraining(variables.trainingId),
      });
    },
  });
}

export function useUpdateModule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<{ title: string; description: string; order_index: number }>;
    }) =>
      apiClient.patch<Module>(`/modules/${id}`, data).then((res) => res.data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: moduleKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: moduleKeys.lists() });
    },
  });
}

export function useDeleteModule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`/modules/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: moduleKeys.lists() });
    },
  });
}

export function useReorderModules() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      trainingId,
      moduleIds,
    }: {
      trainingId: string;
      moduleIds: string[];
    }) =>
      apiClient.put(`/trainings/${trainingId}/modules/reorder`, { moduleIds }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: moduleKeys.listByTraining(variables.trainingId),
      });
    },
  });
}
