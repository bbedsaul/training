import { Module, Global } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BullModule } from '@nestjs/bullmq';
import Redis from 'ioredis';
import { RedisHealthIndicator } from './redis.health';

export const QUEUE_NAMES = {
  CONTENT_GENERATION: 'content-generation',
  TRAINING_GENERATION: 'training-generation',
  QUESTION_GENERATION: 'question-generation',
} as const;

@Global()
@Module({
  imports: [
    BullModule.forRootAsync({
      useFactory: (configService: ConfigService) => ({
        connection: {
          host: configService.get<string>('REDIS_HOST') || 'localhost',
          port: configService.get<number>('REDIS_PORT') || 6379,
          password: configService.get<string>('REDIS_PASSWORD'),
        },
        defaultJobOptions: {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 1000,
          },
          removeOnComplete: 100,
          removeOnFail: 50,
        },
      }),
      inject: [ConfigService],
    }),
    BullModule.registerQueue(
      { name: QUEUE_NAMES.CONTENT_GENERATION },
      { name: QUEUE_NAMES.TRAINING_GENERATION },
      { name: QUEUE_NAMES.QUESTION_GENERATION }
    ),
  ],
  providers: [
    {
      provide: 'REDIS_CLIENT',
      useFactory: (configService: ConfigService): Redis => {
        return new Redis({
          host: configService.get<string>('REDIS_HOST') || 'localhost',
          port: configService.get<number>('REDIS_PORT') || 6379,
          password: configService.get<string>('REDIS_PASSWORD'),
        });
      },
      inject: [ConfigService],
    },
    RedisHealthIndicator,
  ],
  exports: [BullModule, 'REDIS_CLIENT', RedisHealthIndicator],
})
export class RedisModule {}
