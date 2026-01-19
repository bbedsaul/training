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
import { StickyService } from './sticky.service';
import { CreateStickyDto, UpdateStickyDto, ReorderStickiesDto } from './dto/sticky.dto';

@Controller('stickies')
export class StickyController {
  constructor(private readonly stickyService: StickyService) {}

  @Get()
  async findByModule(
    @Query('moduleId', ParseUUIDPipe) moduleId: string,
    @Headers('x-user-id') userId: string
  ) {
    this.validateUserId(userId);
    return this.stickyService.findByModuleId(moduleId, userId);
  }

  @Get(':id')
  async findById(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string
  ) {
    this.validateUserId(userId);
    return this.stickyService.findById(id, userId);
  }

  @Post()
  async create(
    @Headers('x-user-id') userId: string,
    @Body() dto: CreateStickyDto
  ) {
    this.validateUserId(userId);
    return this.stickyService.create(userId, dto);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string,
    @Body() dto: UpdateStickyDto
  ) {
    this.validateUserId(userId);
    return this.stickyService.update(id, userId, dto);
  }

  @Delete(':id')
  async delete(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string
  ) {
    this.validateUserId(userId);
    await this.stickyService.delete(id, userId);
    return { message: 'Sticky deleted successfully' };
  }

  @Post('reorder')
  async reorder(
    @Query('moduleId', ParseUUIDPipe) moduleId: string,
    @Headers('x-user-id') userId: string,
    @Body() dto: ReorderStickiesDto
  ) {
    this.validateUserId(userId);
    return this.stickyService.reorder(moduleId, userId, dto.stickyIds);
  }

  private validateUserId(userId: string): void {
    if (!userId) {
      throw new UnauthorizedException('User ID is required');
    }
  }
}
