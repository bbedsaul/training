import { Module, Global } from '@nestjs/common';
import { AiGateway } from './ai.gateway';

@Global()
@Module({
  providers: [AiGateway],
  exports: [AiGateway],
})
export class WebSocketModule {}
