import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { LlamaService } from './llama.service';

@Module({
  imports: [
    HttpModule.register({
      timeout: 60000,
      maxRedirects: 5,
    }),
  ],
  providers: [LlamaService],
  exports: [LlamaService],
})
export class LlamaModule {}
