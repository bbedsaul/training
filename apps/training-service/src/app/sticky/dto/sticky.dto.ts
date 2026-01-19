import { IsString, IsOptional, IsNumber, IsUUID, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateStickyDto {
  @IsUUID()
  moduleId!: string;

  @IsString()
  title!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @Min(0)
  orderIndex?: number;
}

export class UpdateStickyDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @Min(0)
  orderIndex?: number;
}

export class ReorderStickiesDto {
  @IsUUID('4', { each: true })
  stickyIds!: string[];
}
