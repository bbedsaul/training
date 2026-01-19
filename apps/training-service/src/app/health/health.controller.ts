import { Controller, Get } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckService,
  HealthCheckResult,
  MemoryHealthIndicator,
} from '@nestjs/terminus';

@Controller('health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private memory: MemoryHealthIndicator
  ) {}

  @Get()
  @HealthCheck()
  check(): Promise<HealthCheckResult> {
    return this.health.check([
      () => this.memory.checkHeap('memory_heap', 200 * 1024 * 1024),
    ]);
  }

  @Get('ready')
  ready(): { status: string; service: string; timestamp: string } {
    return {
      status: 'ok',
      service: 'training-service',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('live')
  live(): { status: string } {
    return { status: 'ok' };
  }
}
