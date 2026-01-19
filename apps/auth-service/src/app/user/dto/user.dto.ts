import { IsString, IsOptional, IsUrl, IsObject } from 'class-validator';
import { UserPreferences } from '../entities/user-profile.entity';

export class UpdateProfileDto {
  @IsString()
  @IsOptional()
  displayName?: string;

  @IsUrl()
  @IsOptional()
  avatarUrl?: string;

  @IsObject()
  @IsOptional()
  preferences?: Partial<UserPreferences>;
}

export class CreateProfileDto {
  @IsString()
  @IsOptional()
  displayName?: string;

  @IsString()
  @IsOptional()
  role?: 'admin' | 'author' | 'reviewer' | 'viewer';
}
