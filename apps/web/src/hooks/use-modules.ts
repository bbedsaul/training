'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import type { Module } from './use-trainings';

export interface CreateModuleDto {
  trainingId: string;
  title: string;
  description?: string;
  orderIndex?: number;
}

export interface UpdateModuleDto {
  title?: string;
  description?: string;
  orderIndex?: number;
}

export function useCreateModule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateModuleDto) =>
      apiClient.post<Module>('/api/v1/modules', data),
    onSuccess: (_, { trainingId }) => {
      queryClient.invalidateQueries({ queryKey: ['training', trainingId] });
    },
  });
}

export function useUpdateModule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      trainingId,
      data,
    }: {
      id: string;
      trainingId: string;
      data: UpdateModuleDto;
    }) => apiClient.patch<Module>(`/api/v1/modules/${id}`, data),
    onSuccess: (_, { trainingId }) => {
      queryClient.invalidateQueries({ queryKey: ['training', trainingId] });
    },
  });
}

export function useDeleteModule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, trainingId }: { id: string; trainingId: string }) =>
      apiClient.delete<{ message: string }>(`/api/v1/modules/${id}`),
    onSuccess: (_, { trainingId }) => {
      queryClient.invalidateQueries({ queryKey: ['training', trainingId] });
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
      apiClient.post<Module[]>('/api/v1/modules/reorder', { moduleIds }, {
        params: { trainingId },
      }),
    onSuccess: (_, { trainingId }) => {
      queryClient.invalidateQueries({ queryKey: ['training', trainingId] });
    },
  });
}
