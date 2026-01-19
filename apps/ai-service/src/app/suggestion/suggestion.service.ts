import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { LlamaService } from '../llama/llama.service';
import {
  SuggestionRequestDto,
  SuggestionResponseDto,
  SuggestionAction,
} from './dto/suggestion.dto';

@Injectable()
export class SuggestionService {
  private readonly logger = new Logger(SuggestionService.name);

  constructor(private readonly llamaService: LlamaService) {}

  async getSuggestion(
    dto: SuggestionRequestDto
  ): Promise<SuggestionResponseDto> {
    this.logger.debug(`Processing ${dto.action} request for field: ${dto.field}`);

    let suggestion: string;

    switch (dto.action) {
      case SuggestionAction.SUGGEST:
        suggestion = await this.llamaService.generateContentSuggestion(
          dto.field,
          dto.currentValue || '',
          dto.context || {}
        );
        break;

      case SuggestionAction.EXPAND:
        if (!dto.currentValue) {
          throw new BadRequestException('currentValue is required for expand action');
        }
        suggestion = await this.llamaService.expandContent(
          dto.currentValue,
          JSON.stringify(dto.context || {})
        );
        break;

      case SuggestionAction.REWRITE:
        if (!dto.currentValue) {
          throw new BadRequestException('currentValue is required for rewrite action');
        }
        suggestion = await this.llamaService.rewriteContent(
          dto.currentValue,
          dto.tone || 'professional',
          JSON.stringify(dto.context || {})
        );
        break;

      case SuggestionAction.SUMMARIZE:
        if (!dto.currentValue) {
          throw new BadRequestException('currentValue is required for summarize action');
        }
        suggestion = await this.llamaService.summarizeContent(dto.currentValue);
        break;

      default:
        throw new BadRequestException(`Unknown action: ${dto.action}`);
    }

    return {
      suggestion: suggestion.trim(),
      field: dto.field,
      action: dto.action,
      timestamp: new Date().toISOString(),
    };
  }
}
