import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Logger, Inject } from '@nestjs/common';
import { Job } from 'bullmq';
import { QUEUE_NAMES } from '../redis/redis.module';
import { LlamaService } from '../llama/llama.service';
import { GenerationJobData } from '../generation/generation.service';
import { AiGateway } from '../websocket/ai.gateway';

@Processor(QUEUE_NAMES.CONTENT_GENERATION)
export class ContentProcessor extends WorkerHost {
  private readonly logger = new Logger(ContentProcessor.name);

  constructor(
    private readonly llamaService: LlamaService,
    @Inject(AiGateway) private readonly aiGateway: AiGateway
  ) {
    super();
  }

  async process(job: Job<GenerationJobData>): Promise<unknown> {
    this.logger.log(`Processing content job: ${job.id}`);
    const { userId, prompt, context } = job.data;

    try {
      await job.updateProgress({ percent: 10, message: 'Starting content generation' });
      this.aiGateway.sendJobUpdate(userId, job.id!, 'processing', 10, 'Starting content generation');

      await job.updateProgress({ percent: 30, message: 'Generating content with AI' });
      this.aiGateway.sendJobUpdate(userId, job.id!, 'processing', 30, 'Generating content with AI');

      const result = await this.llamaService.generateContentSuggestion(
        'content',
        prompt,
        { context }
      );

      await job.updateProgress({ percent: 90, message: 'Finalizing content' });
      this.aiGateway.sendJobUpdate(userId, job.id!, 'processing', 90, 'Finalizing content');

      await job.updateProgress({ percent: 100, message: 'Complete' });
      this.aiGateway.sendJobUpdate(userId, job.id!, 'completed', 100, 'Content generation complete');

      return { content: result };
    } catch (error) {
      this.logger.error(`Content job ${job.id} failed:`, error);
      this.aiGateway.sendJobUpdate(userId, job.id!, 'failed', 0, (error as Error).message);
      throw error;
    }
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job<GenerationJobData>): void {
    this.logger.log(`Content job ${job.id} completed`);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job<GenerationJobData>, error: Error): void {
    this.logger.error(`Content job ${job.id} failed: ${error.message}`);
  }
}
