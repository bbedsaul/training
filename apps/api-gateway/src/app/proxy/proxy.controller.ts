import {
  Controller,
  All,
  Req,
  Param,
  HttpException,
  Headers,
} from '@nestjs/common';
import { Request } from 'express';
import { ProxyService } from './proxy.service';
import { ServiceName } from './service-config';
import { Public } from '../auth';

@Controller()
@Public() // TODO: Fix JWT auth - temporarily bypassing
export class ProxyController {
  private readonly serviceMapping: Record<string, ServiceName> = {
    auth: ServiceName.AUTH,
    trainings: ServiceName.TRAINING,
    modules: ServiceName.TRAINING,
    stickies: ServiceName.TRAINING,
    tasks: ServiceName.TRAINING,
    questions: ServiceName.TRAINING,
    ai: ServiceName.AI,
    suggestions: ServiceName.AI,
    generations: ServiceName.AI,
    knowledge: ServiceName.KNOWLEDGE,
    workflow: ServiceName.WORKFLOW,
    versions: ServiceName.WORKFLOW,
    collaborators: ServiceName.WORKFLOW,
  };

  constructor(private readonly proxyService: ProxyService) {}

  private extractUserIdFromToken(authorization?: string): string | undefined {
    if (!authorization?.startsWith('Bearer ')) {
      return undefined;
    }
    try {
      const token = authorization.substring(7);
      // Decode JWT payload without verification (auth is bypassed)
      const payload = JSON.parse(
        Buffer.from(token.split('.')[1], 'base64').toString()
      );
      return payload.sub;
    } catch {
      return undefined;
    }
  }

  @All(':resource')
  async proxyRoot(
    @Param('resource') resource: string,
    @Req() req: Request,
    @Headers('authorization') authorization?: string
  ): Promise<unknown> {
    return this.proxyRequest(resource, '', req, authorization);
  }

  @All(':resource/*')
  async proxyNested(
    @Param('resource') resource: string,
    @Req() req: Request,
    @Headers('authorization') authorization?: string
  ): Promise<unknown> {
    // Extract the path after the resource
    const fullPath = req.path.replace(`/api/v1/${resource}`, '');
    return this.proxyRequest(resource, fullPath, req, authorization);
  }

  private async proxyRequest(
    resource: string,
    subPath: string,
    req: Request,
    authorization?: string
  ): Promise<unknown> {
    const service = this.serviceMapping[resource];

    if (!service) {
      throw new HttpException(`Unknown resource: ${resource}`, 404);
    }

    // For AI service, the resource 'ai' is just a namespace prefix - strip it
    // AI service expects /suggestions, /generation, not /ai/suggestions, /ai/generation
    const path = service === ServiceName.AI && subPath ? subPath : `/${resource}${subPath}`;
    const headers: Record<string, string> = {};

    if (authorization) {
      headers['Authorization'] = authorization;
    }

    // Extract user ID from JWT token directly (since @Public() bypasses auth guard)
    const userId = this.extractUserIdFromToken(authorization);
    if (userId) {
      headers['x-user-id'] = userId;
    } else {
      // TODO: Remove this fallback when auth is fully implemented
      // Use an existing dev user ID for testing when no auth token is provided
      headers['x-user-id'] = 'b8e6b180-33ff-4537-bf5d-256309648bef';
    }

    return this.proxyService.forward({
      service,
      path,
      method: req.method as 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
      data: req.body,
      headers,
      params: req.query as Record<string, string>,
    });
  }
}
