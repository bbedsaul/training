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
import { TrainingService } from './training.service';
import {
  CreateTrainingDto,
  UpdateTrainingDto,
  TrainingFilterDto,
} from './dto/training.dto';

@Controller('trainings')
export class TrainingController {
  constructor(private readonly trainingService: TrainingService) {}

  @Get()
  async findAll(
    @Headers('x-user-id') userId: string,
    @Query() filters: TrainingFilterDto
  ) {
    this.validateUserId(userId);
    return this.trainingService.findAll(userId, filters);
  }

  @Get(':id')
  async findById(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string,
    @Query('include') include?: string
  ) {
    this.validateUserId(userId);

    if (include === 'modules') {
      return this.trainingService.findByIdWithModules(id, userId);
    }

    return this.trainingService.findById(id, userId);
  }

  @Post()
  async create(
    @Headers('x-user-id') userId: string,
    @Body() dto: CreateTrainingDto
  ) {
    this.validateUserId(userId);
    return this.trainingService.create(userId, dto);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string,
    @Body() dto: UpdateTrainingDto
  ) {
    this.validateUserId(userId);
    return this.trainingService.update(id, userId, dto);
  }

  @Delete(':id')
  async delete(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string
  ) {
    this.validateUserId(userId);
    await this.trainingService.delete(id, userId);
    return { message: 'Training deleted successfully' };
  }

  @Post(':id/clone')
  async clone(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string,
    @Body('title') newTitle?: string
  ) {
    this.validateUserId(userId);
    return this.trainingService.clone(id, userId, newTitle);
  }

  private validateUserId(userId: string): void {
    if (!userId) {
      throw new UnauthorizedException('User ID is required');
    }
  }
}
