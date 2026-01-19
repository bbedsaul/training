'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import type { Task } from './use-trainings';

export type TaskType = 'video' | 'document' | 'audio' | 'embed' | 'assessment';

export interface CreateTaskDto {
  stickyId: string;
  title: string;
  type: TaskType;
  content: Record<string, unknown>;
  orderIndex?: number;
}

export interface UpdateTaskDto {
  title?: string;
  type?: TaskType;
  content?: Record<string, unknown>;
  orderIndex?: number;
}

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTaskDto) =>
      apiClient.post<Task>('/api/v1/tasks', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['training'] });
    },
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: UpdateTaskDto;
    }) => apiClient.patch<Task>(`/api/v1/tasks/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['training'] });
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      apiClient.delete<{ message: string }>(`/api/v1/tasks/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['training'] });
    },
  });
}

export function useReorderTasks() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      stickyId,
      taskIds,
    }: {
      stickyId: string;
      taskIds: string[];
    }) =>
      apiClient.post<Task[]>('/api/v1/tasks/reorder', { taskIds }, {
        params: { stickyId },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['training'] });
    },
  });
}
