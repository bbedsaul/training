import { IsString, IsOptional, IsNumber, IsUUID, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateModuleDto {
  @IsUUID()
  trainingId!: string;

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

export class UpdateModuleDto {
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

export class ReorderModulesDto {
  @IsUUID('4', { each: true })
  moduleIds!: string[];
}
