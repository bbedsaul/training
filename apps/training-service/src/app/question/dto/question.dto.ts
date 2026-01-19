import {
  IsString,
  IsOptional,
  IsNumber,
  IsUUID,
  IsEnum,
  IsArray,
  IsObject,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export type QuestionType =
  | 'multiple_choice'
  | 'true_false'
  | 'fill_in_blank'
  | 'matching'
  | 'ordering'
  | 'short_answer';

export class QuestionOptionDto {
  @IsString()
  id!: string;

  @IsString()
  text!: string;

  @IsOptional()
  isCorrect?: boolean;
}

export class CreateQuestionDto {
  @IsUUID()
  taskId!: string;

  @IsEnum([
    'multiple_choice',
    'true_false',
    'fill_in_blank',
    'matching',
    'ordering',
    'short_answer',
  ])
  type!: QuestionType;

  @IsString()
  prompt!: string;

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => QuestionOptionDto)
  options?: QuestionOptionDto[];

  @IsObject()
  correctAnswer!: unknown;

  @IsString()
  @IsOptional()
  feedback?: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  points?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @Min(0)
  orderIndex?: number;
}

export class UpdateQuestionDto {
  @IsEnum([
    'multiple_choice',
    'true_false',
    'fill_in_blank',
    'matching',
    'ordering',
    'short_answer',
  ])
  @IsOptional()
  type?: QuestionType;

  @IsString()
  @IsOptional()
  prompt?: string;

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => QuestionOptionDto)
  options?: QuestionOptionDto[];

  @IsObject()
  @IsOptional()
  correctAnswer?: unknown;

  @IsString()
  @IsOptional()
  feedback?: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  points?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @Min(0)
  orderIndex?: number;
}

export class ReorderQuestionsDto {
  @IsUUID('4', { each: true })
  questionIds!: string[];
}
