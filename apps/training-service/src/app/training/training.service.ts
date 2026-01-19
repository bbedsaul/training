import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { TrainingRepository } from './training.repository';
import {
  Training,
  TrainingWithModules,
  TrainingStatus,
} from './entities/training.entity';
import {
  CreateTrainingDto,
  UpdateTrainingDto,
  TrainingFilterDto,
  PaginatedResponse,
} from './dto/training.dto';

@Injectable()
export class TrainingService {
  constructor(private readonly trainingRepository: TrainingRepository) {}

  async findAll(
    userId: string,
    filters: TrainingFilterDto
  ): Promise<PaginatedResponse<Training>> {
    return this.trainingRepository.findAll(userId, filters);
  }

  async findById(id: string, userId: string): Promise<Training> {
    const training = await this.trainingRepository.findById(id, userId);
    if (!training) {
      throw new NotFoundException(`Training with ID ${id} not found`);
    }
    return training;
  }

  async findByIdWithModules(
    id: string,
    userId: string
  ): Promise<TrainingWithModules> {
    const training = await this.trainingRepository.findByIdWithModules(
      id,
      userId
    );
    if (!training) {
      throw new NotFoundException(`Training with ID ${id} not found`);
    }
    return training;
  }

  async create(userId: string, dto: CreateTrainingDto): Promise<Training> {
    return this.trainingRepository.create(
      userId,
      dto.title,
      dto.description,
      dto.settings
    );
  }

  async update(
    id: string,
    userId: string,
    dto: UpdateTrainingDto
  ): Promise<Training> {
    // Verify training exists and user owns it
    const existing = await this.findById(id, userId);

    // Validate status transitions
    if (dto.status) {
      this.validateStatusTransition(existing.status, dto.status);
    }

    const updates: Record<string, unknown> = {};
    if (dto.title !== undefined) updates['title'] = dto.title;
    if (dto.description !== undefined) updates['description'] = dto.description;
    if (dto.status !== undefined) updates['status'] = dto.status;
    if (dto.settings !== undefined) {
      updates['settings'] = { ...existing.settings, ...dto.settings };
    }

    return this.trainingRepository.update(id, userId, updates);
  }

  async delete(id: string, userId: string): Promise<void> {
    // Verify training exists
    const training = await this.findById(id, userId);

    // Don't allow deleting published trainings
    if (training.status === 'published') {
      throw new ForbiddenException(
        'Cannot delete a published training. Archive it first.'
      );
    }

    await this.trainingRepository.delete(id, userId);
  }

  async clone(id: string, userId: string, newTitle?: string): Promise<Training> {
    const original = await this.findById(id, userId);
    const title = newTitle || `${original.title} (Copy)`;
    return this.trainingRepository.clone(id, userId, title);
  }

  private validateStatusTransition(
    current: TrainingStatus,
    next: TrainingStatus
  ): void {
    const validTransitions: Record<TrainingStatus, TrainingStatus[]> = {
      draft: ['in_review'],
      in_review: ['draft', 'approved'],
      approved: ['in_review', 'published'],
      published: ['archived'],
      archived: ['draft'],
    };

    if (!validTransitions[current]?.includes(next)) {
      throw new BadRequestException(
        `Invalid status transition from '${current}' to '${next}'`
      );
    }
  }
}
