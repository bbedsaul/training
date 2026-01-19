import { UserRole } from '../enums/status.enum';

export interface User {
  id: string;
  email: string;
  display_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  preferences: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

export interface UserProfile {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  preferences: UserPreferences | null;
  created_at: string;
  updated_at: string;
}

export interface UserPreferences {
  defaultTone?: 'professional' | 'casual' | 'academic';
  defaultLength?: 'concise' | 'balanced' | 'detailed';
  includeExamples?: boolean;
  showAIButtons?: boolean;
  autoShowSuggestions?: boolean;
  suggestionCount?: number;
  useKnowledgeBase?: boolean;
  preferredLanguage?: string;
}
