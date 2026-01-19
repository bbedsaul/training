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
import { TaskService } from './task.service';
import { CreateTaskDto, UpdateTaskDto, ReorderTasksDto } from './dto/task.dto';

@Controller('tasks')
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @Get()
  async findBySticky(
    @Query('stickyId', ParseUUIDPipe) stickyId: string,
    @Headers('x-user-id') userId: string
  ) {
    this.validateUserId(userId);
    return this.taskService.findByStickyId(stickyId, userId);
  }

  @Get(':id')
  async findById(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string
  ) {
    this.validateUserId(userId);
    return this.taskService.findById(id, userId);
  }

  @Post()
  async create(@Headers('x-user-id') userId: string, @Body() dto: CreateTaskDto) {
    this.validateUserId(userId);
    return this.taskService.create(userId, dto);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string,
    @Body() dto: UpdateTaskDto
  ) {
    this.validateUserId(userId);
    return this.taskService.update(id, userId, dto);
  }

  @Delete(':id')
  async delete(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string
  ) {
    this.validateUserId(userId);
    await this.taskService.delete(id, userId);
    return { message: 'Task deleted successfully' };
  }

  @Post('reorder')
  async reorder(
    @Query('stickyId', ParseUUIDPipe) stickyId: string,
    @Headers('x-user-id') userId: string,
    @Body() dto: ReorderTasksDto
  ) {
    this.validateUserId(userId);
    return this.taskService.reorder(stickyId, userId, dto.taskIds);
  }

  private validateUserId(userId: string): void {
    if (!userId) {
      throw new UnauthorizedException('User ID is required');
    }
  }
}
