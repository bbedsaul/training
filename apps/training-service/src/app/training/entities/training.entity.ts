export interface Training {
  id: string;
  title: string;
  description: string | null;
  status: TrainingStatus;
  owner_id: string;
  settings: TrainingSettings | null;
  created_at: string;
  updated_at: string;
}

export interface TrainingWithModules extends Training {
  modules: ModuleEntity[];
}

export interface TrainingSettings {
  passingScore?: number;
  allowRetries?: boolean;
  maxRetries?: number;
  showFeedback?: boolean;
}

export type TrainingStatus =
  | 'draft'
  | 'in_review'
  | 'approved'
  | 'published'
  | 'archived';

export interface ModuleEntity {
  id: string;
  training_id: string;
  title: string;
  description: string | null;
  order_index: number;
  created_at: string;
  updated_at: string;
  stickies?: StickyEntity[];
}

export interface StickyEntity {
  id: string;
  module_id: string;
  title: string;
  description: string | null;
  order_index: number;
  created_at: string;
  updated_at: string;
  tasks?: TaskEntity[];
}

export interface TaskEntity {
  id: string;
  sticky_id: string;
  title: string;
  type: TaskType;
  content: Record<string, unknown>;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export type TaskType = 'video' | 'document' | 'audio' | 'embed' | 'assessment';
