import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  Headers,
  UnauthorizedException,
} from '@nestjs/common';
import { GenerationService } from './generation.service';
import {
  CreateGenerationJobDto,
  GenerateQuestionsDto,
  GenerationJobResponseDto,
  JobStatusDto,
} from './dto/generation.dto';

@Controller('generation')
export class GenerationController {
  constructor(private readonly generationService: GenerationService) {}

  @Post('jobs')
  async createJob(
    @Headers('x-user-id') userId: string,
    @Body() dto: CreateGenerationJobDto
  ): Promise<GenerationJobResponseDto> {
    this.validateUserId(userId);
    return this.generationService.createGenerationJob(userId, dto);
  }

  @Post('questions')
  async generateQuestions(
    @Headers('x-user-id') userId: string,
    @Body() dto: GenerateQuestionsDto
  ): Promise<GenerationJobResponseDto> {
    this.validateUserId(userId);
    return this.generationService.createQuestionGenerationJob(userId, dto);
  }

  @Get('jobs')
  async getUserJobs(
    @Headers('x-user-id') userId: string
  ): Promise<GenerationJobResponseDto[]> {
    this.validateUserId(userId);
    return this.generationService.getUserJobs(userId);
  }

  @Get('jobs/:jobId')
  async getJobStatus(
    @Param('jobId') jobId: string,
    @Headers('x-user-id') userId: string
  ): Promise<JobStatusDto> {
    this.validateUserId(userId);
    return this.generationService.getJobStatus(jobId, userId);
  }

  @Delete('jobs/:jobId')
  async cancelJob(
    @Param('jobId') jobId: string,
    @Headers('x-user-id') userId: string
  ): Promise<{ message: string }> {
    this.validateUserId(userId);
    await this.generationService.cancelJob(jobId, userId);
    return { message: 'Job cancelled successfully' };
  }

  private validateUserId(userId: string): void {
    if (!userId) {
      throw new UnauthorizedException('User ID is required');
    }
  }
}
