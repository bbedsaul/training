import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Logger, Inject } from '@nestjs/common';
import { Job } from 'bullmq';
import { SupabaseClient } from '@supabase/supabase-js';
import { QUEUE_NAMES } from '../redis/redis.module';
import { LlamaService } from '../llama/llama.service';
import { GenerationJobData } from '../generation/generation.service';
import { AiGateway } from '../websocket/ai.gateway';

interface GeneratedTraining {
  title: string;
  description: string;
  modules: Array<{
    title: string;
    description: string;
    stickies: Array<{
      title: string;
      description: string;
      tasks: Array<{
        title: string;
        type: string;
        content: string;
      }>;
    }>;
  }>;
}

@Processor(QUEUE_NAMES.TRAINING_GENERATION)
export class TrainingProcessor extends WorkerHost {
  private readonly logger = new Logger(TrainingProcessor.name);

  constructor(
    private readonly llamaService: LlamaService,
    @Inject('SUPABASE_CLIENT') private readonly supabase: SupabaseClient,
    @Inject(AiGateway) private readonly aiGateway: AiGateway
  ) {
    super();
  }

  async process(job: Job<GenerationJobData>): Promise<unknown> {
    this.logger.log(`Processing training generation job: ${job.id}`);
    const { userId, prompt, context } = job.data;

    try {
      await job.updateProgress({ percent: 5, message: 'Starting training generation' });
      this.aiGateway.sendJobUpdate(userId, job.id!, 'processing', 5, 'Starting training generation');

      // Generate training outline with AI
      await job.updateProgress({ percent: 15, message: 'Generating training outline' });
      this.aiGateway.sendJobUpdate(userId, job.id!, 'processing', 15, 'Generating training outline');

      const outlineResponse = await this.llamaService.generateTrainingOutline(
        prompt,
        context || ''
      );

      // Parse the AI response
      let trainingData: GeneratedTraining;
      try {
        const jsonMatch = outlineResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          trainingData = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error('No JSON found in response');
        }
      } catch {
        this.logger.error('Failed to parse AI response:', outlineResponse);
        throw new Error('Failed to parse AI-generated training structure');
      }

      await job.updateProgress({ percent: 30, message: 'Creating training in database' });
      this.aiGateway.sendJobUpdate(userId, job.id!, 'processing', 30, 'Creating training in database');

      // Create the training
      const { data: training, error: trainingError } = await this.supabase
        .from('trainings')
        .insert({
          owner_id: userId,
          title: trainingData.title,
          description: trainingData.description,
          status: 'draft',
        })
        .select()
        .single();

      if (trainingError) throw trainingError;

      const totalModules = trainingData.modules.length;
      let progress = 30;

      // Create modules
      for (let mi = 0; mi < trainingData.modules.length; mi++) {
        const module = trainingData.modules[mi];
        const moduleProgress = 30 + Math.floor((mi / totalModules) * 50);

        await job.updateProgress({
          percent: moduleProgress,
          message: `Creating module: ${module.title}`,
        });
        this.aiGateway.sendJobUpdate(
          userId,
          job.id!,
          'processing',
          moduleProgress,
          `Creating module: ${module.title}`
        );

        const { data: createdModule, error: moduleError } = await this.supabase
          .from('modules')
          .insert({
            training_id: training.id,
            title: module.title,
            description: module.description,
            order_index: mi,
          })
          .select()
          .single();

        if (moduleError) throw moduleError;

        // Create stickies
        for (let si = 0; si < module.stickies.length; si++) {
          const sticky = module.stickies[si];

          const { data: createdSticky, error: stickyError } = await this.supabase
            .from('stickies')
            .insert({
              module_id: createdModule.id,
              title: sticky.title,
              description: sticky.description,
              order_index: si,
            })
            .select()
            .single();

          if (stickyError) throw stickyError;

          // Create tasks
          for (let ti = 0; ti < sticky.tasks.length; ti++) {
            const task = sticky.tasks[ti];

            const { error: taskError } = await this.supabase.from('tasks').insert({
              sticky_id: createdSticky.id,
              title: task.title,
              type: this.mapTaskType(task.type),
              content: task.content,
              order_index: ti,
            });

            if (taskError) throw taskError;
          }
        }
      }

      await job.updateProgress({ percent: 90, message: 'Finalizing training' });
      this.aiGateway.sendJobUpdate(userId, job.id!, 'processing', 90, 'Finalizing training');

      await job.updateProgress({ percent: 100, message: 'Training generation complete' });
      this.aiGateway.sendJobUpdate(userId, job.id!, 'completed', 100, 'Training generation complete');

      return {
        trainingId: training.id,
        title: training.title,
        modulesCreated: trainingData.modules.length,
      };
    } catch (error) {
      this.logger.error(`Training generation job ${job.id} failed:`, error);
      this.aiGateway.sendJobUpdate(userId, job.id!, 'failed', 0, (error as Error).message);
      throw error;
    }
  }

  private mapTaskType(type: string): string {
    const validTypes = ['video', 'document', 'assessment'];
    const normalizedType = type.toLowerCase();
    return validTypes.includes(normalizedType) ? normalizedType : 'document';
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job<GenerationJobData>): void {
    this.logger.log(`Training generation job ${job.id} completed`);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job<GenerationJobData>, error: Error): void {
    this.logger.error(`Training generation job ${job.id} failed: ${error.message}`);
  }
}
