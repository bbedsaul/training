import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  IsEnum,
  MaxLength,
} from 'class-validator';

export enum CollaboratorRole {
  EDITOR = 'editor',
  VIEWER = 'viewer',
  REVIEWER = 'reviewer',
}

export class AddCollaboratorDto {
  @IsUUID()
  trainingId!: string;

  @IsUUID()
  userId!: string;

  @IsEnum(CollaboratorRole)
  role!: CollaboratorRole;
}

export class UpdateCollaboratorDto {
  @IsEnum(CollaboratorRole)
  role!: CollaboratorRole;
}

export class CollaboratorResponseDto {
  id!: string;
  trainingId!: string;
  userId!: string;
  userEmail?: string;
  userName?: string;
  role!: CollaboratorRole;
  createdAt!: string;
}

export class CreateCommentDto {
  @IsUUID()
  trainingId!: string;

  @IsUUID()
  @IsOptional()
  moduleId?: string;

  @IsUUID()
  @IsOptional()
  stickyId?: string;

  @IsUUID()
  @IsOptional()
  taskId?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  content!: string;

  @IsUUID()
  @IsOptional()
  parentId?: string;
}

export class UpdateCommentDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  content!: string;
}

export class CommentResponseDto {
  id!: string;
  trainingId!: string;
  moduleId?: string;
  stickyId?: string;
  taskId?: string;
  authorId!: string;
  authorName?: string;
  content!: string;
  parentId?: string;
  isResolved!: boolean;
  createdAt!: string;
  updatedAt!: string;
  replies?: CommentResponseDto[];
}
