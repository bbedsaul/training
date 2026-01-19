export enum TrainingStatus {
  DRAFT = 'draft',
  IN_REVIEW = 'in_review',
  APPROVED = 'approved',
  PUBLISHED = 'published',
  ARCHIVED = 'archived',
}

export enum TaskType {
  VIDEO = 'video',
  DOCUMENT = 'document',
  AUDIO = 'audio',
  EMBED = 'embed',
  ASSESSMENT = 'assessment',
}

export enum QuestionType {
  MULTIPLE_CHOICE = 'multiple_choice',
  TRUE_FALSE = 'true_false',
  FILL_IN_BLANK = 'fill_in_blank',
  MATCHING = 'matching',
  ORDERING = 'ordering',
  SHORT_ANSWER = 'short_answer',
}

export enum UserRole {
  ADMIN = 'admin',
  AUTHOR = 'author',
  REVIEWER = 'reviewer',
  VIEWER = 'viewer',
}

export enum ProcessingStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  READY = 'ready',
  FAILED = 'failed',
}

export enum JobStatus {
  QUEUED = 'queued',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

export enum CollaboratorRole {
  EDITOR = 'editor',
  REVIEWER = 'reviewer',
  VIEWER = 'viewer',
}

export enum KnowledgeType {
  DOCUMENT = 'document',
  URL = 'url',
  TEXT = 'text',
}
