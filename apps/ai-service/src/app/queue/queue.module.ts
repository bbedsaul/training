import { Module, forwardRef } from '@nestjs/common';
import { ContentProcessor } from './content.processor';
import { TrainingProcessor } from './training.processor';
import { QuestionProcessor } from './question.processor';
import { LlamaModule } from '../llama/llama.module';
import { WebSocketModule } from '../websocket/websocket.module';

@Module({
  imports: [LlamaModule, forwardRef(() => WebSocketModule)],
  providers: [ContentProcessor, TrainingProcessor, QuestionProcessor],
  exports: [ContentProcessor, TrainingProcessor, QuestionProcessor],
})
export class QueueModule {}
