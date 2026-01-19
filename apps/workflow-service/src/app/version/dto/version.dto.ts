import { IsString, IsNotEmpty, IsOptional, IsUUID } from 'class-validator';

export class CreateVersionDto {
  @IsUUID()
  trainingId!: string;

  @IsString()
  @IsOptional()
  description?: string;
}

export class VersionResponseDto {
  id!: string;
  trainingId!: string;
  versionNumber!: number;
  description?: string;
  snapshot!: TrainingSnapshot;
  createdBy!: string;
  createdAt!: string;
}

export interface TrainingSnapshot {
  training: {
    id: string;
    title: string;
    description: string;
    status: string;
  };
  modules: Array<{
    id: string;
    title: string;
    description: string;
    orderIndex: number;
    stickies: Array<{
      id: string;
      title: string;
      description: string;
      orderIndex: number;
      tasks: Array<{
        id: string;
        title: string;
        type: string;
        content: string;
        orderIndex: number;
        questions?: Array<{
          id: string;
          type: string;
          prompt: string;
          options: unknown;
          correctAnswer: unknown;
          feedback: string;
          points: number;
          orderIndex: number;
        }>;
      }>;
    }>;
  }>;
}
