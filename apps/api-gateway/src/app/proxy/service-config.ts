import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export enum ServiceName {
  AUTH = 'auth',
  TRAINING = 'training',
  AI = 'ai',
  KNOWLEDGE = 'knowledge',
  WORKFLOW = 'workflow',
}

export interface ServiceEndpoint {
  name: ServiceName;
  baseUrl: string;
  healthPath: string;
}

@Injectable()
export class ServiceConfig {
  private readonly services: Map<ServiceName, ServiceEndpoint>;

  constructor(private configService: ConfigService) {
    this.services = new Map([
      [
        ServiceName.AUTH,
        {
          name: ServiceName.AUTH,
          baseUrl: this.configService.get<string>(
            'AUTH_SERVICE_URL',
            'http://localhost:3001'
          ),
          healthPath: '/health',
        },
      ],
      [
        ServiceName.TRAINING,
        {
          name: ServiceName.TRAINING,
          baseUrl: this.configService.get<string>(
            'TRAINING_SERVICE_URL',
            'http://localhost:3002'
          ),
          healthPath: '/health',
        },
      ],
      [
        ServiceName.AI,
        {
          name: ServiceName.AI,
          baseUrl: this.configService.get<string>(
            'AI_SERVICE_URL',
            'http://localhost:3003'
          ),
          healthPath: '/health',
        },
      ],
      [
        ServiceName.KNOWLEDGE,
        {
          name: ServiceName.KNOWLEDGE,
          baseUrl: this.configService.get<string>(
            'KNOWLEDGE_SERVICE_URL',
            'http://localhost:3004'
          ),
          healthPath: '/health',
        },
      ],
      [
        ServiceName.WORKFLOW,
        {
          name: ServiceName.WORKFLOW,
          baseUrl: this.configService.get<string>(
            'WORKFLOW_SERVICE_URL',
            'http://localhost:3005'
          ),
          healthPath: '/health',
        },
      ],
    ]);
  }

  getService(name: ServiceName): ServiceEndpoint | undefined {
    return this.services.get(name);
  }

  getServiceUrl(name: ServiceName): string {
    const service = this.services.get(name);
    if (!service) {
      throw new Error(`Service ${name} not configured`);
    }
    return service.baseUrl;
  }

  getAllServices(): ServiceEndpoint[] {
    return Array.from(this.services.values());
  }
}
