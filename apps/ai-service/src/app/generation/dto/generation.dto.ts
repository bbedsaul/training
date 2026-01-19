import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  IsNumber,
  IsArray,
  IsEnum,
  Min,
  Max,
} from 'class-validator';

export enum GenerationJobType {
  FULL_TRAINING = 'full_training',
  MODULE_CONTENT = 'module_content',
  QUESTIONS = 'questions',
}

export enum JobStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

export class CreateGenerationJobDto {
  @IsEnum(GenerationJobType)
  type!: GenerationJobType;

  @IsString()
  @IsNotEmpty()
  prompt!: string;

  @IsString()
  @IsOptional()
  context?: string;

  @IsUUID()
  @IsOptional()
  trainingId?: string;

  @IsUUID()
  @IsOptional()
  moduleId?: string;

  @IsUUID()
  @IsOptional()
  taskId?: string;
}

export class GenerateQuestionsDto {
  @IsUUID()
  taskId!: string;

  @IsString()
  @IsNotEmpty()
  topic!: string;

  @IsString()
  @IsOptional()
  content?: string;

  @IsNumber()
  @Min(1)
  @Max(20)
  count!: number;

  @IsArray()
  @IsString({ each: true })
  types!: string[];
}

export class GenerationJobResponseDto {
  jobId!: string;
  type!: GenerationJobType;
  status!: JobStatus;
  createdAt!: string;
  progress?: number;
  result?: unknown;
  error?: string;
}

export class JobStatusDto {
  jobId!: string;
  status!: JobStatus;
  progress!: number;
  message?: string;
  result?: unknown;
  error?: string;
}
