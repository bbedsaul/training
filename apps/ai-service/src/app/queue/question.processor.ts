import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Logger, Inject } from '@nestjs/common';
import { Job } from 'bullmq';
import { SupabaseClient } from '@supabase/supabase-js';
import { QUEUE_NAMES } from '../redis/redis.module';
import { LlamaService } from '../llama/llama.service';
import { QuestionJobData } from '../generation/generation.service';
import { AiGateway } from '../websocket/ai.gateway';

interface GeneratedQuestion {
  type: string;
  prompt: string;
  options?: string[];
  correctAnswer: string;
  feedback?: string;
}

interface GeneratedQuestions {
  questions: GeneratedQuestion[];
}

@Processor(QUEUE_NAMES.QUESTION_GENERATION)
export class QuestionProcessor extends WorkerHost {
  private readonly logger = new Logger(QuestionProcessor.name);

  constructor(
    private readonly llamaService: LlamaService,
    @Inject('SUPABASE_CLIENT') private readonly supabase: SupabaseClient,
    @Inject(AiGateway) private readonly aiGateway: AiGateway
  ) {
    super();
  }

  async process(job: Job<QuestionJobData>): Promise<unknown> {
    this.logger.log(`Processing question generation job: ${job.id}`);
    const { userId, taskId, topic, content, count, types } = job.data;

    try {
      await job.updateProgress({ percent: 10, message: 'Starting question generation' });
      this.aiGateway.sendJobUpdate(userId, job.id!, 'processing', 10, 'Starting question generation');

      // Generate questions with AI
      await job.updateProgress({ percent: 30, message: 'Generating questions with AI' });
      this.aiGateway.sendJobUpdate(userId, job.id!, 'processing', 30, 'Generating questions with AI');

      const questionsResponse = await this.llamaService.generateAssessmentQuestions(
        topic,
        content || topic,
        count,
        types
      );

      // Parse the AI response
      let questionsData: GeneratedQuestions;
      try {
        const jsonMatch = questionsResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          questionsData = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error('No JSON found in response');
        }
      } catch {
        this.logger.error('Failed to parse AI response:', questionsResponse);
        throw new Error('Failed to parse AI-generated questions');
      }

      await job.updateProgress({ percent: 50, message: 'Saving questions to database' });
      this.aiGateway.sendJobUpdate(userId, job.id!, 'processing', 50, 'Saving questions to database');

      // Get the current max order_index for the task
      const { data: existingQuestions } = await this.supabase
        .from('assessment_questions')
        .select('order_index')
        .eq('task_id', taskId)
        .order('order_index', { ascending: false })
        .limit(1);

      let startIndex = existingQuestions?.[0]?.order_index !== undefined
        ? existingQuestions[0].order_index + 1
        : 0;

      const createdQuestions = [];

      // Save questions to database
      for (let i = 0; i < questionsData.questions.length; i++) {
        const question = questionsData.questions[i];
        const progress = 50 + Math.floor((i / questionsData.questions.length) * 40);

        await job.updateProgress({
          percent: progress,
          message: `Saving question ${i + 1} of ${questionsData.questions.length}`,
        });

        const { data: createdQuestion, error } = await this.supabase
          .from('assessment_questions')
          .insert({
            task_id: taskId,
            type: this.mapQuestionType(question.type),
            prompt: question.prompt,
            options: question.options
              ? question.options.map((opt, idx) => ({ id: `opt_${idx}`, text: opt }))
              : null,
            correct_answer: question.correctAnswer,
            feedback: question.feedback || null,
            points: 10,
            order_index: startIndex + i,
          })
          .select()
          .single();

        if (error) throw error;
        createdQuestions.push(createdQuestion);
      }

      await job.updateProgress({ percent: 100, message: 'Question generation complete' });
      this.aiGateway.sendJobUpdate(userId, job.id!, 'completed', 100, 'Question generation complete');

      return {
        taskId,
        questionsCreated: createdQuestions.length,
        questions: createdQuestions,
      };
    } catch (error) {
      this.logger.error(`Question generation job ${job.id} failed:`, error);
      this.aiGateway.sendJobUpdate(userId, job.id!, 'failed', 0, (error as Error).message);
      throw error;
    }
  }

  private mapQuestionType(type: string): string {
    const typeMap: Record<string, string> = {
      multiple_choice: 'multiple_choice',
      multiplechoice: 'multiple_choice',
      true_false: 'true_false',
      truefalse: 'true_false',
      boolean: 'true_false',
      short_answer: 'short_answer',
      shortanswer: 'short_answer',
      text: 'short_answer',
    };

    const normalizedType = type.toLowerCase().replace(/[_\s]/g, '');
    return typeMap[normalizedType] || 'multiple_choice';
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job<QuestionJobData>): void {
    this.logger.log(`Question generation job ${job.id} completed`);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job<QuestionJobData>, error: Error): void {
    this.logger.error(`Question generation job ${job.id} failed: ${error.message}`);
  }
}
