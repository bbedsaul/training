import { Injectable, Logger, NotFoundException, Inject } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue, Job } from 'bullmq';
import { QUEUE_NAMES } from '../redis/redis.module';
import {
  CreateGenerationJobDto,
  GenerateQuestionsDto,
  GenerationJobResponseDto,
  JobStatusDto,
  JobStatus,
  GenerationJobType,
} from './dto/generation.dto';
import Redis from 'ioredis';

export interface GenerationJobData {
  userId: string;
  type: GenerationJobType;
  prompt: string;
  context?: string;
  trainingId?: string;
  moduleId?: string;
  taskId?: string;
}

export interface QuestionJobData {
  userId: string;
  taskId: string;
  topic: string;
  content?: string;
  count: number;
  types: string[];
}

@Injectable()
export class GenerationService {
  private readonly logger = new Logger(GenerationService.name);

  constructor(
    @InjectQueue(QUEUE_NAMES.CONTENT_GENERATION)
    private readonly contentQueue: Queue,
    @InjectQueue(QUEUE_NAMES.TRAINING_GENERATION)
    private readonly trainingQueue: Queue,
    @InjectQueue(QUEUE_NAMES.QUESTION_GENERATION)
    private readonly questionQueue: Queue,
    @Inject('REDIS_CLIENT') private readonly redis: Redis
  ) {}

  async createGenerationJob(
    userId: string,
    dto: CreateGenerationJobDto
  ): Promise<GenerationJobResponseDto> {
    const jobData: GenerationJobData = {
      userId,
      type: dto.type,
      prompt: dto.prompt,
      context: dto.context,
      trainingId: dto.trainingId,
      moduleId: dto.moduleId,
      taskId: dto.taskId,
    };

    let job: Job;

    switch (dto.type) {
      case GenerationJobType.FULL_TRAINING:
        job = await this.trainingQueue.add('generate-training', jobData, {
          priority: 1,
        });
        break;

      case GenerationJobType.MODULE_CONTENT:
        job = await this.contentQueue.add('generate-module', jobData, {
          priority: 2,
        });
        break;

      default:
        job = await this.contentQueue.add('generate-content', jobData, {
          priority: 3,
        });
    }

    this.logger.log(`Created generation job: ${job.id} for user: ${userId}`);

    await this.storeJobMetadata(job.id!, userId, dto.type);

    return {
      jobId: job.id!,
      type: dto.type,
      status: JobStatus.PENDING,
      createdAt: new Date().toISOString(),
    };
  }

  async createQuestionGenerationJob(
    userId: string,
    dto: GenerateQuestionsDto
  ): Promise<GenerationJobResponseDto> {
    const jobData: QuestionJobData = {
      userId,
      taskId: dto.taskId,
      topic: dto.topic,
      content: dto.content,
      count: dto.count,
      types: dto.types,
    };

    const job = await this.questionQueue.add('generate-questions', jobData, {
      priority: 2,
    });

    this.logger.log(`Created question generation job: ${job.id} for user: ${userId}`);

    await this.storeJobMetadata(job.id!, userId, GenerationJobType.QUESTIONS);

    return {
      jobId: job.id!,
      type: GenerationJobType.QUESTIONS,
      status: JobStatus.PENDING,
      createdAt: new Date().toISOString(),
    };
  }

  async getJobStatus(jobId: string, userId: string): Promise<JobStatusDto> {
    const metadata = await this.getJobMetadata(jobId);

    if (!metadata || metadata.userId !== userId) {
      throw new NotFoundException(`Job ${jobId} not found`);
    }

    let job: Job | undefined;

    switch (metadata.type) {
      case GenerationJobType.FULL_TRAINING:
        job = await this.trainingQueue.getJob(jobId);
        break;
      case GenerationJobType.QUESTIONS:
        job = await this.questionQueue.getJob(jobId);
        break;
      default:
        job = await this.contentQueue.getJob(jobId);
    }

    if (!job) {
      throw new NotFoundException(`Job ${jobId} not found`);
    }

    const state = await job.getState();
    const progress =
      typeof job.progress === 'number' ? job.progress : (job.progress as { percent?: number })?.percent || 0;

    return {
      jobId,
      status: this.mapJobState(state),
      progress,
      message: (job.progress as { message?: string })?.message,
      result: job.returnvalue,
      error: job.failedReason,
    };
  }

  async cancelJob(jobId: string, userId: string): Promise<void> {
    const metadata = await this.getJobMetadata(jobId);

    if (!metadata || metadata.userId !== userId) {
      throw new NotFoundException(`Job ${jobId} not found`);
    }

    let job: Job | undefined;

    switch (metadata.type) {
      case GenerationJobType.FULL_TRAINING:
        job = await this.trainingQueue.getJob(jobId);
        break;
      case GenerationJobType.QUESTIONS:
        job = await this.questionQueue.getJob(jobId);
        break;
      default:
        job = await this.contentQueue.getJob(jobId);
    }

    if (job) {
      await job.remove();
      await this.redis.del(`job:${jobId}:meta`);
      this.logger.log(`Cancelled job: ${jobId}`);
    }
  }

  async getUserJobs(userId: string): Promise<GenerationJobResponseDto[]> {
    const keys = await this.redis.keys('job:*:meta');
    const jobs: GenerationJobResponseDto[] = [];

    for (const key of keys) {
      const metadata = await this.redis.hgetall(key);
      if (metadata.userId === userId) {
        const jobId = key.split(':')[1];
        try {
          const status = await this.getJobStatus(jobId, userId);
          jobs.push({
            jobId,
            type: metadata.type as GenerationJobType,
            status: status.status,
            createdAt: metadata.createdAt,
            progress: status.progress,
            result: status.result,
            error: status.error,
          });
        } catch {
          // Job may have been cleaned up
        }
      }
    }

    return jobs;
  }

  private async storeJobMetadata(
    jobId: string,
    userId: string,
    type: GenerationJobType
  ): Promise<void> {
    await this.redis.hset(`job:${jobId}:meta`, {
      userId,
      type,
      createdAt: new Date().toISOString(),
    });
    await this.redis.expire(`job:${jobId}:meta`, 86400); // 24 hour TTL
  }

  private async getJobMetadata(
    jobId: string
  ): Promise<{ userId: string; type: GenerationJobType; createdAt: string } | null> {
    const data = await this.redis.hgetall(`job:${jobId}:meta`);
    if (!data.userId) return null;
    return {
      userId: data.userId,
      type: data.type as GenerationJobType,
      createdAt: data.createdAt,
    };
  }

  private mapJobState(state: string): JobStatus {
    switch (state) {
      case 'completed':
        return JobStatus.COMPLETED;
      case 'failed':
        return JobStatus.FAILED;
      case 'active':
        return JobStatus.PROCESSING;
      default:
        return JobStatus.PENDING;
    }
  }
}
