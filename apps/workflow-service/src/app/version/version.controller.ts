import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Headers,
  UnauthorizedException,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { VersionService } from './version.service';
import { CreateVersionDto, VersionResponseDto } from './dto/version.dto';

@Controller('versions')
export class VersionController {
  constructor(private readonly versionService: VersionService) {}

  @Get()
  async findAll(
    @Query('trainingId', ParseUUIDPipe) trainingId: string,
    @Headers('x-user-id') userId: string
  ): Promise<VersionResponseDto[]> {
    this.validateUserId(userId);
    return this.versionService.findAll(trainingId, userId);
  }

  @Get(':id')
  async findById(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string
  ): Promise<VersionResponseDto> {
    this.validateUserId(userId);
    return this.versionService.findById(id, userId);
  }

  @Post()
  async createSnapshot(
    @Headers('x-user-id') userId: string,
    @Body() dto: CreateVersionDto
  ): Promise<VersionResponseDto> {
    this.validateUserId(userId);
    return this.versionService.createSnapshot(userId, dto);
  }

  @Post(':id/restore')
  async restore(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-user-id') userId: string
  ): Promise<{ trainingId: string; restoredFromVersion: number }> {
    this.validateUserId(userId);
    return this.versionService.restore(id, userId);
  }

  private validateUserId(userId: string): void {
    if (!userId) {
      throw new UnauthorizedException('User ID is required');
    }
  }
}
