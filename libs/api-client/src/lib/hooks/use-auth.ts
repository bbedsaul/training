import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchApi, apiClient } from '../axios-client';
import type { User } from '@training-tools/shared-types';

export const authKeys = {
  user: ['auth', 'user'] as const,
  session: ['auth', 'session'] as const,
};

export function useCurrentUser() {
  return useQuery({
    queryKey: authKeys.user,
    queryFn: () => fetchApi<User>('/auth/me'),
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (credentials: { email: string; password: string }) =>
      apiClient
        .post<{ user: User; access_token: string }>('/auth/login', credentials)
        .then((res) => res.data),
    onSuccess: (data) => {
      if (typeof window !== 'undefined') {
        localStorage.setItem('access_token', data.access_token);
      }
      queryClient.setQueryData(authKeys.user, data.user);
    },
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: (data: {
      email: string;
      password: string;
      display_name?: string;
    }) =>
      apiClient
        .post<{ user: User; access_token: string }>('/auth/register', data)
        .then((res) => res.data),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => apiClient.post('/auth/logout'),
    onSuccess: () => {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('access_token');
      }
      queryClient.clear();
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { display_name?: string; avatar_url?: string }) =>
      apiClient.patch<User>('/auth/profile', data).then((res) => res.data),
    onSuccess: (data) => {
      queryClient.setQueryData(authKeys.user, data);
    },
  });
}
