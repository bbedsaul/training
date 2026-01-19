import {
  Injectable,
  Logger,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import {
  AddCollaboratorDto,
  UpdateCollaboratorDto,
  CollaboratorResponseDto,
  CollaboratorRole,
  CreateCommentDto,
  UpdateCommentDto,
  CommentResponseDto,
} from './dto/collaboration.dto';

interface CollaboratorEntity {
  id: string;
  training_id: string;
  user_id: string;
  role: CollaboratorRole;
  created_at: string;
  users?: {
    email: string;
    full_name: string;
  };
}

interface CommentEntity {
  id: string;
  training_id: string;
  module_id: string | null;
  sticky_id: string | null;
  task_id: string | null;
  author_id: string;
  content: string;
  parent_id: string | null;
  is_resolved: boolean;
  created_at: string;
  updated_at: string;
  users?: {
    full_name: string;
  };
}

@Injectable()
export class CollaborationService {
  private readonly logger = new Logger(CollaborationService.name);

  constructor(@Inject('SUPABASE_CLIENT') private supabase: SupabaseClient) {}

  // Collaborator methods
  async getCollaborators(
    trainingId: string,
    userId: string
  ): Promise<CollaboratorResponseDto[]> {
    await this.verifyTrainingAccess(trainingId, userId);

    const { data, error } = await this.supabase
      .from('collaborators')
      .select('*, users(email, full_name)')
      .eq('training_id', trainingId);

    if (error) throw error;
    return (data || []).map(this.mapCollaboratorToResponse);
  }

  async addCollaborator(
    requesterId: string,
    dto: AddCollaboratorDto
  ): Promise<CollaboratorResponseDto> {
    await this.verifyOwnership(dto.trainingId, requesterId);

    // Check if already a collaborator
    const { data: existing } = await this.supabase
      .from('collaborators')
      .select('id')
      .eq('training_id', dto.trainingId)
      .eq('user_id', dto.userId)
      .single();

    if (existing) {
      throw new BadRequestException('User is already a collaborator');
    }

    const { data, error } = await this.supabase
      .from('collaborators')
      .insert({
        training_id: dto.trainingId,
        user_id: dto.userId,
        role: dto.role,
      })
      .select('*, users(email, full_name)')
      .single();

    if (error) throw error;

    this.logger.log(
      `Added collaborator ${dto.userId} to training ${dto.trainingId}`
    );

    return this.mapCollaboratorToResponse(data);
  }

  async updateCollaborator(
    collaboratorId: string,
    requesterId: string,
    dto: UpdateCollaboratorDto
  ): Promise<CollaboratorResponseDto> {
    const { data: collaborator, error: fetchError } = await this.supabase
      .from('collaborators')
      .select('training_id')
      .eq('id', collaboratorId)
      .single();

    if (fetchError || !collaborator) {
      throw new NotFoundException(`Collaborator ${collaboratorId} not found`);
    }

    await this.verifyOwnership(collaborator.training_id, requesterId);

    const { data, error } = await this.supabase
      .from('collaborators')
      .update({ role: dto.role })
      .eq('id', collaboratorId)
      .select('*, users(email, full_name)')
      .single();

    if (error) throw error;
    return this.mapCollaboratorToResponse(data);
  }

  async removeCollaborator(
    collaboratorId: string,
    requesterId: string
  ): Promise<void> {
    const { data: collaborator, error: fetchError } = await this.supabase
      .from('collaborators')
      .select('training_id, user_id')
      .eq('id', collaboratorId)
      .single();

    if (fetchError || !collaborator) {
      throw new NotFoundException(`Collaborator ${collaboratorId} not found`);
    }

    // Allow owner to remove anyone, or collaborators to remove themselves
    const training = await this.getTraining(collaborator.training_id);
    if (training.owner_id !== requesterId && collaborator.user_id !== requesterId) {
      throw new ForbiddenException('Access denied');
    }

    const { error } = await this.supabase
      .from('collaborators')
      .delete()
      .eq('id', collaboratorId);

    if (error) throw error;

    this.logger.log(`Removed collaborator ${collaboratorId}`);
  }

  // Comment methods
  async getComments(
    trainingId: string,
    userId: string
  ): Promise<CommentResponseDto[]> {
    await this.verifyTrainingAccess(trainingId, userId);

    const { data, error } = await this.supabase
      .from('comments')
      .select('*, users(full_name)')
      .eq('training_id', trainingId)
      .is('parent_id', null)
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Fetch replies for each comment
    const commentsWithReplies = await Promise.all(
      (data || []).map(async (comment) => {
        const { data: replies } = await this.supabase
          .from('comments')
          .select('*, users(full_name)')
          .eq('parent_id', comment.id)
          .order('created_at', { ascending: true });

        return {
          ...this.mapCommentToResponse(comment),
          replies: (replies || []).map(this.mapCommentToResponse),
        };
      })
    );

    return commentsWithReplies;
  }

  async createComment(
    userId: string,
    dto: CreateCommentDto
  ): Promise<CommentResponseDto> {
    await this.verifyTrainingAccess(dto.trainingId, userId);

    const { data, error } = await this.supabase
      .from('comments')
      .insert({
        training_id: dto.trainingId,
        module_id: dto.moduleId || null,
        sticky_id: dto.stickyId || null,
        task_id: dto.taskId || null,
        author_id: userId,
        content: dto.content,
        parent_id: dto.parentId || null,
      })
      .select('*, users(full_name)')
      .single();

    if (error) throw error;

    this.logger.log(`Created comment on training ${dto.trainingId}`);
    return this.mapCommentToResponse(data);
  }

  async updateComment(
    commentId: string,
    userId: string,
    dto: UpdateCommentDto
  ): Promise<CommentResponseDto> {
    const { data: comment, error: fetchError } = await this.supabase
      .from('comments')
      .select('author_id')
      .eq('id', commentId)
      .single();

    if (fetchError || !comment) {
      throw new NotFoundException(`Comment ${commentId} not found`);
    }

    if (comment.author_id !== userId) {
      throw new ForbiddenException('Can only edit your own comments');
    }

    const { data, error } = await this.supabase
      .from('comments')
      .update({
        content: dto.content,
        updated_at: new Date().toISOString(),
      })
      .eq('id', commentId)
      .select('*, users(full_name)')
      .single();

    if (error) throw error;
    return this.mapCommentToResponse(data);
  }

  async deleteComment(commentId: string, userId: string): Promise<void> {
    const { data: comment, error: fetchError } = await this.supabase
      .from('comments')
      .select('author_id, training_id')
      .eq('id', commentId)
      .single();

    if (fetchError || !comment) {
      throw new NotFoundException(`Comment ${commentId} not found`);
    }

    // Allow author or training owner to delete
    const training = await this.getTraining(comment.training_id);
    if (comment.author_id !== userId && training.owner_id !== userId) {
      throw new ForbiddenException('Access denied');
    }

    // Delete replies first
    await this.supabase.from('comments').delete().eq('parent_id', commentId);

    const { error } = await this.supabase
      .from('comments')
      .delete()
      .eq('id', commentId);

    if (error) throw error;
    this.logger.log(`Deleted comment ${commentId}`);
  }

  async resolveComment(commentId: string, userId: string): Promise<CommentResponseDto> {
    const { data: comment, error: fetchError } = await this.supabase
      .from('comments')
      .select('training_id')
      .eq('id', commentId)
      .single();

    if (fetchError || !comment) {
      throw new NotFoundException(`Comment ${commentId} not found`);
    }

    await this.verifyTrainingAccess(comment.training_id, userId);

    const { data, error } = await this.supabase
      .from('comments')
      .update({ is_resolved: true })
      .eq('id', commentId)
      .select('*, users(full_name)')
      .single();

    if (error) throw error;
    return this.mapCommentToResponse(data);
  }

  private async verifyTrainingAccess(
    trainingId: string,
    userId: string
  ): Promise<void> {
    const training = await this.getTraining(trainingId);

    if (training.owner_id !== userId) {
      const { data: collaborator } = await this.supabase
        .from('collaborators')
        .select('id')
        .eq('training_id', trainingId)
        .eq('user_id', userId)
        .single();

      if (!collaborator) {
        throw new ForbiddenException('Access denied');
      }
    }
  }

  private async verifyOwnership(
    trainingId: string,
    userId: string
  ): Promise<void> {
    const training = await this.getTraining(trainingId);

    if (training.owner_id !== userId) {
      throw new ForbiddenException('Only the owner can perform this action');
    }
  }

  private async getTraining(
    trainingId: string
  ): Promise<{ id: string; owner_id: string }> {
    const { data, error } = await this.supabase
      .from('trainings')
      .select('id, owner_id')
      .eq('id', trainingId)
      .single();

    if (error || !data) {
      throw new NotFoundException(`Training ${trainingId} not found`);
    }

    return data;
  }

  private mapCollaboratorToResponse(
    entity: CollaboratorEntity
  ): CollaboratorResponseDto {
    return {
      id: entity.id,
      trainingId: entity.training_id,
      userId: entity.user_id,
      userEmail: entity.users?.email,
      userName: entity.users?.full_name,
      role: entity.role,
      createdAt: entity.created_at,
    };
  }

  private mapCommentToResponse(entity: CommentEntity): CommentResponseDto {
    return {
      id: entity.id,
      trainingId: entity.training_id,
      moduleId: entity.module_id || undefined,
      stickyId: entity.sticky_id || undefined,
      taskId: entity.task_id || undefined,
      authorId: entity.author_id,
      authorName: entity.users?.full_name,
      content: entity.content,
      parentId: entity.parent_id || undefined,
      isResolved: entity.is_resolved,
      createdAt: entity.created_at,
      updatedAt: entity.updated_at,
    };
  }
}
