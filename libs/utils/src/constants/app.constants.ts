// API Configuration
export const API_VERSION = 'v1';
export const API_PREFIX = `/api/${API_VERSION}`;

// Pagination defaults
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

// Training limits
export const MAX_MODULES_PER_TRAINING = 50;
export const MAX_STICKIES_PER_MODULE = 30;
export const MAX_TASKS_PER_STICKY = 20;
export const MAX_QUESTIONS_PER_ASSESSMENT = 100;

// Content limits
export const MAX_TITLE_LENGTH = 200;
export const MAX_DESCRIPTION_LENGTH = 2000;
export const MAX_DOCUMENT_CONTENT_LENGTH = 50000;

// AI Configuration
export const DEFAULT_SUGGESTION_COUNT = 3;
export const MAX_SUGGESTION_COUNT = 10;
export const AI_SUGGESTION_CACHE_TTL = 300; // 5 minutes in seconds
export const AI_RATE_LIMIT_PER_MINUTE = 30;

// File upload limits
export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
export const ALLOWED_DOCUMENT_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/markdown',
];

// Assessment defaults
export const DEFAULT_QUESTION_POINTS = 10;
export const DEFAULT_PASSING_SCORE = 70;
export const DEFAULT_RETRY_LIMIT = 3;

// Service ports
export const SERVICE_PORTS = {
  API_GATEWAY: 3000,
  AUTH_SERVICE: 3001,
  TRAINING_SERVICE: 3002,
  AI_SERVICE: 3003,
  KNOWLEDGE_SERVICE: 3004,
  WORKFLOW_SERVICE: 3005,
} as const;

// Status colors for UI
export const STATUS_COLORS = {
  draft: '#6b7280',
  in_review: '#f59e0b',
  approved: '#10b981',
  published: '#2563eb',
  archived: '#9ca3af',
} as const;

// Question type labels
export const QUESTION_TYPE_LABELS = {
  multiple_choice: 'Multiple Choice',
  true_false: 'True/False',
  fill_in_blank: 'Fill in the Blank',
  matching: 'Matching',
  ordering: 'Ordering',
  short_answer: 'Short Answer',
} as const;

// Task type labels
export const TASK_TYPE_LABELS = {
  video: 'Video',
  document: 'Document',
  audio: 'Audio',
  embed: 'Embed',
  assessment: 'Assessment',
} as const;
