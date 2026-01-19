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
} from '@nestjs/common';
import { QuestionService } from './question.service';
import {
  CreateQuestionDto,
  UpdateQuestionDto,
  ReorderQuestionsDto,
} from './dto/question.dto';

@Controller('questions')
export class QuestionController {
  constructor(private readonly questionService: QuestionService) {}

  @Get()
  async findByTask(
    @Query('taskId', ParseUUIDPipe) taskId: string,
    @Headers('x-user-id') userId: string
  ) {
    this.validateUserId(userId);
    return this.questionService.findByTaskId(taskId, userId);
  }

  @Get(':id')
  async findById(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string
  ) {
    this.validateUserId(userId);
    return this.questionService.findById(id, userId);
  }

  @Post()
  async create(
    @Headers('x-user-id') userId: string,
    @Body() dto: CreateQuestionDto
  ) {
    this.validateUserId(userId);
    return this.questionService.create(userId, dto);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string,
    @Body() dto: UpdateQuestionDto
  ) {
    this.validateUserId(userId);
    return this.questionService.update(id, userId, dto);
  }

  @Delete(':id')
  async delete(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string
  ) {
    this.validateUserId(userId);
    await this.questionService.delete(id, userId);
    return { message: 'Question deleted successfully' };
  }

  @Post('reorder')
  async reorder(
    @Query('taskId', ParseUUIDPipe) taskId: string,
    @Headers('x-user-id') userId: string,
    @Body() dto: ReorderQuestionsDto
  ) {
    this.validateUserId(userId);
    return this.questionService.reorder(taskId, userId, dto.questionIds);
  }

  private validateUserId(userId: string): void {
    if (!userId) {
      throw new UnauthorizedException('User ID is required');
    }
  }
}
