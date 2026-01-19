import { Module } from '@nestjs/common';
import { StickyController } from './sticky.controller';
import { StickyService } from './sticky.service';

@Module({
  controllers: [StickyController],
  providers: [StickyService],
  exports: [StickyService],
})
export class StickyModule {}
