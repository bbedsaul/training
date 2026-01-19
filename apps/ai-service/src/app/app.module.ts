import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TerminusModule } from '@nestjs/terminus';
import { SupabaseModule } from './supabase/supabase.module';
import { RedisModule } from './redis/redis.module';
import { LlamaModule } from './llama/llama.module';
import { SuggestionModule } from './suggestion/suggestion.module';
import { GenerationModule } from './generation/generation.module';
import { QueueModule } from './queue/queue.module';
import { WebSocketModule } from './websocket/websocket.module';
import { HealthController } from './health/health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    TerminusModule,
    SupabaseModule,
    RedisModule,
    WebSocketModule,
    LlamaModule,
    SuggestionModule,
    GenerationModule,
    QueueModule,
  ],
  controllers: [HealthController],
  providers: [],
})
export class AppModule {}
