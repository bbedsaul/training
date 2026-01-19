import {
  IsString,
  IsOptional,
  IsNumber,
  IsUUID,
  IsEnum,
  IsObject,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export type TaskType = 'video' | 'document' | 'audio' | 'embed' | 'assessment';

export class CreateTaskDto {
  @IsUUID()
  stickyId!: string;

  @IsString()
  title!: string;

  @IsEnum(['video', 'document', 'audio', 'embed', 'assessment'])
  type!: TaskType;

  @IsObject()
  content!: Record<string, unknown>;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @Min(0)
  orderIndex?: number;
}

export class UpdateTaskDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsEnum(['video', 'document', 'audio', 'embed', 'assessment'])
  @IsOptional()
  type?: TaskType;

  @IsObject()
  @IsOptional()
  content?: Record<string, unknown>;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @Min(0)
  orderIndex?: number;
}

export class ReorderTasksDto {
  @IsUUID('4', { each: true })
  taskIds!: string[];
}
