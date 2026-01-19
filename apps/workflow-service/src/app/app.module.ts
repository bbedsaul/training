import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TerminusModule } from '@nestjs/terminus';
import { SupabaseModule } from './supabase/supabase.module';
import { HealthController } from './health/health.controller';
import { WorkflowModule } from './workflow/workflow.module';
import { VersionModule } from './version/version.module';
import { CollaborationModule } from './collaboration/collaboration.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    TerminusModule,
    SupabaseModule,
    WorkflowModule,
    VersionModule,
    CollaborationModule,
  ],
  controllers: [HealthController],
  providers: [],
})
export class AppModule {}
