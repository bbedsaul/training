import {
  IsString,
  IsOptional,
  IsEnum,
  IsObject,
  IsNumber,
  IsBoolean,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { TrainingStatus } from '../entities/training.entity';

export class TrainingSettingsDto {
  @IsNumber()
  @IsOptional()
  @Min(0)
  @Max(100)
  passingScore?: number;

  @IsBoolean()
  @IsOptional()
  allowRetries?: boolean;

  @IsNumber()
  @IsOptional()
  @Min(0)
  maxRetries?: number;

  @IsBoolean()
  @IsOptional()
  showFeedback?: boolean;
}

export class CreateTrainingDto {
  @IsString()
  title!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsObject()
  @IsOptional()
  @Type(() => TrainingSettingsDto)
  settings?: TrainingSettingsDto;
}

export class UpdateTrainingDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(['draft', 'in_review', 'approved', 'published', 'archived'])
  @IsOptional()
  status?: TrainingStatus;

  @IsObject()
  @IsOptional()
  @Type(() => TrainingSettingsDto)
  settings?: TrainingSettingsDto;
}

export class TrainingFilterDto {
  @IsEnum(['draft', 'in_review', 'approved', 'published', 'archived'])
  @IsOptional()
  status?: TrainingStatus;

  @IsString()
  @IsOptional()
  search?: string;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @Min(1)
  page?: number = 1;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @IsString()
  @IsOptional()
  sortBy?: 'created_at' | 'updated_at' | 'title' = 'updated_at';

  @IsString()
  @IsOptional()
  sortOrder?: 'asc' | 'desc' = 'desc';
}

export class PaginatedResponse<T> {
  data!: T[];
  meta!: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
