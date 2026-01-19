import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';

interface JobUpdatePayload {
  jobId: string;
  status: string;
  progress: number;
  message: string;
  result?: unknown;
}

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: '/ai',
})
export class AiGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(AiGateway.name);
  private userSockets: Map<string, Set<string>> = new Map();

  handleConnection(client: Socket): void {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket): void {
    this.logger.log(`Client disconnected: ${client.id}`);
    this.removeClientFromAllUsers(client.id);
  }

  @SubscribeMessage('subscribe')
  handleSubscribe(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { userId: string }
  ): void {
    const { userId } = data;

    if (!userId) {
      client.emit('error', { message: 'userId is required' });
      return;
    }

    if (!this.userSockets.has(userId)) {
      this.userSockets.set(userId, new Set());
    }
    this.userSockets.get(userId)!.add(client.id);

    client.join(`user:${userId}`);
    this.logger.log(`Client ${client.id} subscribed to user: ${userId}`);

    client.emit('subscribed', { userId });
  }

  @SubscribeMessage('unsubscribe')
  handleUnsubscribe(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { userId: string }
  ): void {
    const { userId } = data;

    if (this.userSockets.has(userId)) {
      this.userSockets.get(userId)!.delete(client.id);
      if (this.userSockets.get(userId)!.size === 0) {
        this.userSockets.delete(userId);
      }
    }

    client.leave(`user:${userId}`);
    this.logger.log(`Client ${client.id} unsubscribed from user: ${userId}`);
  }

  @SubscribeMessage('subscribeToJob')
  handleSubscribeToJob(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { jobId: string }
  ): void {
    const { jobId } = data;

    if (!jobId) {
      client.emit('error', { message: 'jobId is required' });
      return;
    }

    client.join(`job:${jobId}`);
    this.logger.log(`Client ${client.id} subscribed to job: ${jobId}`);
  }

  sendJobUpdate(
    userId: string,
    jobId: string,
    status: string,
    progress: number,
    message: string,
    result?: unknown
  ): void {
    const payload: JobUpdatePayload = {
      jobId,
      status,
      progress,
      message,
      result,
    };

    this.server.to(`user:${userId}`).emit('jobUpdate', payload);
    this.server.to(`job:${jobId}`).emit('jobUpdate', payload);

    this.logger.debug(`Sent job update: ${jobId} - ${status} - ${progress}%`);
  }

  sendJobCompleted(userId: string, jobId: string, result: unknown): void {
    this.sendJobUpdate(userId, jobId, 'completed', 100, 'Job completed', result);
  }

  sendJobFailed(userId: string, jobId: string, error: string): void {
    this.server.to(`user:${userId}`).emit('jobFailed', { jobId, error });
    this.server.to(`job:${jobId}`).emit('jobFailed', { jobId, error });
  }

  private removeClientFromAllUsers(clientId: string): void {
    for (const [userId, sockets] of this.userSockets.entries()) {
      sockets.delete(clientId);
      if (sockets.size === 0) {
        this.userSockets.delete(userId);
      }
    }
  }
}
