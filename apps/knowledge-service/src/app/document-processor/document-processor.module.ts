import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { DocumentProcessorService } from './document-processor.service';
import { KnowledgeModule } from '../knowledge/knowledge.module';

@Module({
  imports: [
    HttpModule.register({
      timeout: 60000,
      maxRedirects: 5,
    }),
    KnowledgeModule,
  ],
  providers: [DocumentProcessorService],
  exports: [DocumentProcessorService],
})
export class DocumentProcessorModule {}
