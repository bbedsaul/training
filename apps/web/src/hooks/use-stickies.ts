'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import type { Sticky } from './use-trainings';

export interface CreateStickyDto {
  moduleId: string;
  title: string;
  description?: string;
  orderIndex?: number;
}

export interface UpdateStickyDto {
  title?: string;
  description?: string;
  orderIndex?: number;
}

export function useCreateSticky() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateStickyDto) =>
      apiClient.post<Sticky>('/api/v1/stickies', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['training'] });
    },
  });
}

export function useUpdateSticky() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: UpdateStickyDto;
    }) => apiClient.patch<Sticky>(`/api/v1/stickies/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['training'] });
    },
  });
}

export function useDeleteSticky() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      apiClient.delete<{ message: string }>(`/api/v1/stickies/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['training'] });
    },
  });
}

export function useReorderStickies() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      moduleId,
      stickyIds,
    }: {
      moduleId: string;
      stickyIds: string[];
    }) =>
      apiClient.post<Sticky[]>('/api/v1/stickies/reorder', { stickyIds }, {
        params: { moduleId },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['training'] });
    },
  });
}
