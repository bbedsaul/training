import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsObject,
} from 'class-validator';

export enum SuggestionAction {
  SUGGEST = 'suggest',
  EXPAND = 'expand',
  REWRITE = 'rewrite',
  SUMMARIZE = 'summarize',
}

export class SuggestionRequestDto {
  @IsEnum(SuggestionAction)
  action!: SuggestionAction;

  @IsString()
  @IsNotEmpty()
  field!: string;

  @IsString()
  @IsOptional()
  currentValue?: string;

  @IsObject()
  @IsOptional()
  context?: Record<string, unknown>;

  @IsString()
  @IsOptional()
  tone?: string;
}

export class SuggestionResponseDto {
  suggestion!: string;
  field!: string;
  action!: SuggestionAction;
  timestamp!: string;
}
