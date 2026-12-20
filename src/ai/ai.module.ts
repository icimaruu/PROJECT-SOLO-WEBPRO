import { Module } from '@nestjs/common';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { AiAuthGuard } from './guards/ai-auth.guard';

@Module({
  controllers: [AiController],
  providers: [AiService, AiAuthGuard],
})
export class AiModule {}
