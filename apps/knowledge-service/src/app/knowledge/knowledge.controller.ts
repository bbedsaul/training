import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  Headers,
  UnauthorizedException,
  ParseUUIDPipe,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { KnowledgeService } from './knowledge.service';
import {
  CreateKnowledgeSourceDto,
  UpdateKnowledgeSourceDto,
  KnowledgeSourceResponseDto,
  KnowledgeSourceType,
} from './dto/knowledge.dto';

interface UploadedFileType {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

@Controller('knowledge')
export class KnowledgeController {
  constructor(private readonly knowledgeService: KnowledgeService) {}

  @Get()
  async findAll(
    @Headers('x-user-id') userId: string,
    @Query('trainingId') trainingId?: string
  ): Promise<KnowledgeSourceResponseDto[]> {
    this.validateUserId(userId);
    return this.knowledgeService.findAll(userId, trainingId);
  }

  @Get(':id')
  async findById(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string
  ): Promise<KnowledgeSourceResponseDto> {
    this.validateUserId(userId);
    return this.knowledgeService.findById(id, userId);
  }

  @Post()
  async create(
    @Headers('x-user-id') userId: string,
    @Body() dto: CreateKnowledgeSourceDto
  ): Promise<KnowledgeSourceResponseDto> {
    this.validateUserId(userId);

    if (dto.type === KnowledgeSourceType.URL) {
      return this.knowledgeService.createFromUrl(userId, dto);
    }

    return this.knowledgeService.create(userId, dto);
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @Headers('x-user-id') userId: string,
    @UploadedFile() file: UploadedFileType,
    @Body('title') title: string,
    @Body('trainingId') trainingId?: string
  ): Promise<KnowledgeSourceResponseDto> {
    this.validateUserId(userId);

    if (!file) {
      throw new Error('File is required');
    }

    return this.knowledgeService.createFromFile(
      userId,
      title || file.originalname,
      {
        buffer: file.buffer,
        originalname: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
      },
      trainingId
    );
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string,
    @Body() dto: UpdateKnowledgeSourceDto
  ): Promise<KnowledgeSourceResponseDto> {
    this.validateUserId(userId);
    return this.knowledgeService.update(id, userId, dto);
  }

  @Delete(':id')
  async delete(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string
  ): Promise<{ message: string }> {
    this.validateUserId(userId);
    await this.knowledgeService.delete(id, userId);
    return { message: 'Knowledge source deleted successfully' };
  }

  private validateUserId(userId: string): void {
    if (!userId) {
      throw new UnauthorizedException('User ID is required');
    }
  }
}
