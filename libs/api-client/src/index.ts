// Axios client
export { apiClient, fetchApi } from './lib/axios-client';

// Query Provider
export { QueryProvider } from './lib/query-provider';

// Auth hooks
export {
  authKeys,
  useCurrentUser,
  useLogin,
  useRegister,
  useLogout,
  useUpdateProfile,
} from './lib/hooks/use-auth';

// Training hooks
export {
  trainingKeys,
  useTrainings,
  useTraining,
  useCreateTraining,
  useUpdateTraining,
  useDeleteTraining,
} from './lib/hooks/use-trainings';

// Module hooks
export {
  moduleKeys,
  useModules,
  useModule,
  useCreateModule,
  useUpdateModule,
  useDeleteModule,
  useReorderModules,
} from './lib/hooks/use-modules';
