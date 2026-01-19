import {
  Controller,
  Post,
  Body,
  Headers,
  UnauthorizedException,
} from '@nestjs/common';
import { SuggestionService } from './suggestion.service';
import { SuggestionRequestDto, SuggestionResponseDto } from './dto/suggestion.dto';

@Controller('suggestions')
export class SuggestionController {
  constructor(private readonly suggestionService: SuggestionService) {}

  @Post()
  async getSuggestion(
    @Headers('x-user-id') userId: string,
    @Body() dto: SuggestionRequestDto
  ): Promise<SuggestionResponseDto> {
    // User ID is optional for suggestions - used for rate limiting/tracking
    // TODO: Re-enable user ID requirement when auth is fully implemented
    return this.suggestionService.getSuggestion(dto);
  }
}
