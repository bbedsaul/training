export interface UserProfile {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  role: 'admin' | 'author' | 'reviewer' | 'viewer';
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
