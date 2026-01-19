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
import { ModuleService } from './module.service';
import { CreateModuleDto, UpdateModuleDto, ReorderModulesDto } from './dto/module.dto';

@Controller('modules')
export class ModuleController {
  constructor(private readonly moduleService: ModuleService) {}

  @Get()
  async findByTraining(
    @Query('trainingId', ParseUUIDPipe) trainingId: string,
    @Headers('x-user-id') userId: string
  ) {
    this.validateUserId(userId);
    return this.moduleService.findByTrainingId(trainingId, userId);
  }

  @Get(':id')
  async findById(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string
  ) {
    this.validateUserId(userId);
    return this.moduleService.findById(id, userId);
  }

  @Post()
  async create(
    @Headers('x-user-id') userId: string,
    @Body() dto: CreateModuleDto
  ) {
    this.validateUserId(userId);
    return this.moduleService.create(userId, dto);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string,
    @Body() dto: UpdateModuleDto
  ) {
    this.validateUserId(userId);
    return this.moduleService.update(id, userId, dto);
  }

  @Delete(':id')
  async delete(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string
  ) {
    this.validateUserId(userId);
    await this.moduleService.delete(id, userId);
    return { message: 'Module deleted successfully' };
  }

  @Post('reorder')
  async reorder(
    @Query('trainingId', ParseUUIDPipe) trainingId: string,
    @Headers('x-user-id') userId: string,
    @Body() dto: ReorderModulesDto
  ) {
    this.validateUserId(userId);
    return this.moduleService.reorder(trainingId, userId, dto.moduleIds);
  }

  private validateUserId(userId: string): void {
    if (!userId) {
      throw new UnauthorizedException('User ID is required');
    }
  }
}
