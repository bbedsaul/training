import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsUUID,
  IsUrl,
  MaxLength,
} from 'class-validator';

export enum KnowledgeSourceType {
  TEXT = 'text',
  URL = 'url',
  FILE = 'file',
}

export enum ProcessingStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

export class CreateKnowledgeSourceDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title!: string;

  @IsEnum(KnowledgeSourceType)
  type!: KnowledgeSourceType;

  @IsString()
  @IsOptional()
  content?: string;

  @IsUrl()
  @IsOptional()
  url?: string;

  @IsUUID()
  @IsOptional()
  trainingId?: string;
}

export class UpdateKnowledgeSourceDto {
  @IsString()
  @IsOptional()
  @MaxLength(255)
  title?: string;

  @IsString()
  @IsOptional()
  content?: string;
}

export class KnowledgeSourceResponseDto {
  id!: string;
  userId!: string;
  trainingId?: string;
  title!: string;
  type!: KnowledgeSourceType;
  content?: string;
  url?: string;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  processingStatus!: ProcessingStatus;
  extractedText?: string;
  createdAt!: string;
  updatedAt!: string;
}
