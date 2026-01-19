import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Headers,
  UnauthorizedException,
  ParseUUIDPipe,
} from '@nestjs/common';
import { WorkflowService } from './workflow.service';
import {
  WorkflowTransitionDto,
  WorkflowStateDto,
  WorkflowHistoryDto,
} from './dto/workflow.dto';

@Controller('workflow')
export class WorkflowController {
  constructor(private readonly workflowService: WorkflowService) {}

  @Get('trainings/:trainingId')
  async getWorkflowState(
    @Param('trainingId', ParseUUIDPipe) trainingId: string,
    @Headers('x-user-id') userId: string
  ): Promise<WorkflowStateDto> {
    this.validateUserId(userId);
    return this.workflowService.getWorkflowState(trainingId, userId);
  }

  @Post('transition')
  async transition(
    @Headers('x-user-id') userId: string,
    @Body() dto: WorkflowTransitionDto
  ): Promise<WorkflowStateDto> {
    this.validateUserId(userId);
    return this.workflowService.transition(userId, dto);
  }

  @Post('trainings/:trainingId/submit')
  async submitForReview(
    @Param('trainingId', ParseUUIDPipe) trainingId: string,
    @Headers('x-user-id') userId: string,
    @Body('comment') comment?: string
  ): Promise<WorkflowStateDto> {
    this.validateUserId(userId);
    return this.workflowService.submitForReview(trainingId, userId, comment);
  }

  @Post('trainings/:trainingId/approve')
  async approve(
    @Param('trainingId', ParseUUIDPipe) trainingId: string,
    @Headers('x-user-id') userId: string,
    @Body('comment') comment?: string
  ): Promise<WorkflowStateDto> {
    this.validateUserId(userId);
    return this.workflowService.approve(trainingId, userId, comment);
  }

  @Post('trainings/:trainingId/reject')
  async reject(
    @Param('trainingId', ParseUUIDPipe) trainingId: string,
    @Headers('x-user-id') userId: string,
    @Body('comment') comment?: string
  ): Promise<WorkflowStateDto> {
    this.validateUserId(userId);
    return this.workflowService.reject(trainingId, userId, comment);
  }

  @Post('trainings/:trainingId/publish')
  async publish(
    @Param('trainingId', ParseUUIDPipe) trainingId: string,
    @Headers('x-user-id') userId: string,
    @Body('comment') comment?: string
  ): Promise<WorkflowStateDto> {
    this.validateUserId(userId);
    return this.workflowService.publish(trainingId, userId, comment);
  }

  @Post('trainings/:trainingId/archive')
  async archive(
    @Param('trainingId', ParseUUIDPipe) trainingId: string,
    @Headers('x-user-id') userId: string,
    @Body('comment') comment?: string
  ): Promise<WorkflowStateDto> {
    this.validateUserId(userId);
    return this.workflowService.archive(trainingId, userId, comment);
  }

  @Get('trainings/:trainingId/history')
  async getHistory(
    @Param('trainingId', ParseUUIDPipe) trainingId: string,
    @Headers('x-user-id') userId: string
  ): Promise<WorkflowHistoryDto[]> {
    this.validateUserId(userId);
    return this.workflowService.getHistory(trainingId, userId);
  }

  private validateUserId(userId: string): void {
    if (!userId) {
      throw new UnauthorizedException('User ID is required');
    }
  }
}
