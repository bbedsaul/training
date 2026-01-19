import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TerminusModule } from '@nestjs/terminus';
import { SupabaseModule } from './supabase/supabase.module';
import { HealthController } from './health/health.controller';
import { TrainingModule } from './training/training.module';
import { ModuleModule } from './module/module.module';
import { StickyModule } from './sticky/sticky.module';
import { TaskModule } from './task/task.module';
import { QuestionModule } from './question/question.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    TerminusModule,
    SupabaseModule,
    TrainingModule,
    ModuleModule,
    StickyModule,
    TaskModule,
    QuestionModule,
  ],
  controllers: [HealthController],
  providers: [],
})
export class AppModule {}
