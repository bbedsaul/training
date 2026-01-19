import { KnowledgeType, ProcessingStatus } from '../enums/status.enum';

export interface KnowledgeSource {
  id: string;
  user_id: string;
  name: string;
  type: KnowledgeType;
  source_url: string | null;
  content: string | null;
  metadata: KnowledgeMetadata | null;
  status: ProcessingStatus;
  created_at: string;
  updated_at: string;
}

export interface KnowledgeMetadata {
  file_size?: number;
  file_type?: string;
  page_count?: number;
  word_count?: number;
  extracted_at?: string;
}

export interface KnowledgeChunk {
  id: string;
  source_id: string;
  content: string;
  chunk_index: number;
  embedding?: number[];
  created_at: string;
}
