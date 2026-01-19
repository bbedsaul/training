import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  Headers,
  UnauthorizedException,
  ParseUUIDPipe,
} from '@nestjs/common';
import { CollaborationService } from './collaboration.service';
import {
  AddCollaboratorDto,
  UpdateCollaboratorDto,
  CollaboratorResponseDto,
  CreateCommentDto,
  UpdateCommentDto,
  CommentResponseDto,
} from './dto/collaboration.dto';

@Controller()
export class CollaborationController {
  constructor(private readonly collaborationService: CollaborationService) {}

  // Collaborator endpoints
  @Get('collaborators')
  async getCollaborators(
    @Query('trainingId', ParseUUIDPipe) trainingId: string,
    @Headers('x-user-id') userId: string
  ): Promise<CollaboratorResponseDto[]> {
    this.validateUserId(userId);
    return this.collaborationService.getCollaborators(trainingId, userId);
  }

  @Post('collaborators')
  async addCollaborator(
    @Headers('x-user-id') userId: string,
    @Body() dto: AddCollaboratorDto
  ): Promise<CollaboratorResponseDto> {
    this.validateUserId(userId);
    return this.collaborationService.addCollaborator(userId, dto);
  }

  @Patch('collaborators/:id')
  async updateCollaborator(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string,
    @Body() dto: UpdateCollaboratorDto
  ): Promise<CollaboratorResponseDto> {
    this.validateUserId(userId);
    return this.collaborationService.updateCollaborator(id, userId, dto);
  }

  @Delete('collaborators/:id')
  async removeCollaborator(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string
  ): Promise<{ message: string }> {
    this.validateUserId(userId);
    await this.collaborationService.removeCollaborator(id, userId);
    return { message: 'Collaborator removed successfully' };
  }

  // Comment endpoints
  @Get('comments')
  async getComments(
    @Query('trainingId', ParseUUIDPipe) trainingId: string,
    @Headers('x-user-id') userId: string
  ): Promise<CommentResponseDto[]> {
    this.validateUserId(userId);
    return this.collaborationService.getComments(trainingId, userId);
  }

  @Post('comments')
  async createComment(
    @Headers('x-user-id') userId: string,
    @Body() dto: CreateCommentDto
  ): Promise<CommentResponseDto> {
    this.validateUserId(userId);
    return this.collaborationService.createComment(userId, dto);
  }

  @Patch('comments/:id')
  async updateComment(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string,
    @Body() dto: UpdateCommentDto
  ): Promise<CommentResponseDto> {
    this.validateUserId(userId);
    return this.collaborationService.updateComment(id, userId, dto);
  }

  @Delete('comments/:id')
  async deleteComment(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string
  ): Promise<{ message: string }> {
    this.validateUserId(userId);
    await this.collaborationService.deleteComment(id, userId);
    return { message: 'Comment deleted successfully' };
  }

  @Post('comments/:id/resolve')
  async resolveComment(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string
  ): Promise<CommentResponseDto> {
    this.validateUserId(userId);
    return this.collaborationService.resolveComment(id, userId);
  }

  private validateUserId(userId: string): void {
    if (!userId) {
      throw new UnauthorizedException('User ID is required');
    }
  }
}
