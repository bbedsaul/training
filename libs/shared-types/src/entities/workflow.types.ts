import { TrainingStatus, CollaboratorRole } from '../enums/status.enum';

export interface WorkflowState {
  id: string;
  training_id: string;
  status: TrainingStatus;
  submitted_by: string | null;
  reviewed_by: string | null;
  submitted_at: string | null;
  reviewed_at: string | null;
  comments: string | null;
  created_at: string;
}

export interface TrainingVersion {
  id: string;
  training_id: string;
  version_number: number;
  snapshot: TrainingSnapshot;
  published_by: string;
  published_at: string;
  created_at: string;
}

export interface TrainingSnapshot {
  training: Record<string, unknown>;
  modules: Record<string, unknown>[];
  stickies: Record<string, unknown>[];
  tasks: Record<string, unknown>[];
  questions: Record<string, unknown>[];
}

export interface Collaborator {
  id: string;
  training_id: string;
  user_id: string;
  role: CollaboratorRole;
  invited_by: string;
  invited_at: string;
  accepted_at: string | null;
}

export interface Comment {
  id: string;
  training_id: string;
  user_id: string;
  target_type: 'training' | 'module' | 'sticky' | 'task';
  target_id: string;
  content: string;
  resolved: boolean;
  created_at: string;
}
