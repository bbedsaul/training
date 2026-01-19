import { Injectable, Logger, Inject } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { KnowledgeService } from '../knowledge/knowledge.service';
import { ProcessingStatus } from '../knowledge/dto/knowledge.dto';

@Injectable()
export class DocumentProcessorService {
  private readonly logger = new Logger(DocumentProcessorService.name);

  constructor(
    private readonly httpService: HttpService,
    private readonly knowledgeService: KnowledgeService
  ) {}

  async processUrl(knowledgeSourceId: string, url: string): Promise<void> {
    this.logger.log(`Processing URL: ${url} for source: ${knowledgeSourceId}`);

    try {
      await this.knowledgeService.updateProcessingStatus(
        knowledgeSourceId,
        ProcessingStatus.PROCESSING
      );

      const response = await firstValueFrom(
        this.httpService.get(url, {
          timeout: 30000,
          headers: {
            'User-Agent': 'TrainingPlatform/1.0 (Knowledge Extraction)',
          },
        })
      );

      const extractedText = this.extractTextFromHtml(response.data);

      await this.knowledgeService.updateProcessingStatus(
        knowledgeSourceId,
        ProcessingStatus.COMPLETED,
        extractedText
      );

      this.logger.log(`Successfully processed URL for source: ${knowledgeSourceId}`);
    } catch (error) {
      this.logger.error(
        `Failed to process URL for source: ${knowledgeSourceId}`,
        error
      );

      await this.knowledgeService.updateProcessingStatus(
        knowledgeSourceId,
        ProcessingStatus.FAILED
      );
    }
  }

  async processFile(
    knowledgeSourceId: string,
    fileUrl: string,
    mimeType: string
  ): Promise<void> {
    this.logger.log(
      `Processing file: ${fileUrl} (${mimeType}) for source: ${knowledgeSourceId}`
    );

    try {
      await this.knowledgeService.updateProcessingStatus(
        knowledgeSourceId,
        ProcessingStatus.PROCESSING
      );

      let extractedText = '';

      if (mimeType === 'text/plain') {
        const response = await firstValueFrom(
          this.httpService.get(fileUrl, { responseType: 'text' })
        );
        extractedText = response.data;
      } else if (mimeType === 'application/pdf') {
        // In production, would use a PDF parsing library like pdf-parse
        extractedText = `[PDF content extraction would happen here for: ${fileUrl}]`;
      } else if (
        mimeType ===
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ) {
        // In production, would use mammoth or similar library
        extractedText = `[DOCX content extraction would happen here for: ${fileUrl}]`;
      } else {
        extractedText = `[Unsupported file type: ${mimeType}]`;
      }

      await this.knowledgeService.updateProcessingStatus(
        knowledgeSourceId,
        ProcessingStatus.COMPLETED,
        extractedText
      );

      this.logger.log(`Successfully processed file for source: ${knowledgeSourceId}`);
    } catch (error) {
      this.logger.error(
        `Failed to process file for source: ${knowledgeSourceId}`,
        error
      );

      await this.knowledgeService.updateProcessingStatus(
        knowledgeSourceId,
        ProcessingStatus.FAILED
      );
    }
  }

  private extractTextFromHtml(html: string): string {
    // Simple HTML text extraction
    // In production, would use cheerio or jsdom for better extraction
    return html
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .substring(0, 50000); // Limit to 50k chars
  }
}
