import { Module } from '@nestjs/common';
import { LearnerGuard } from '../auth/learner.guard.js';
import { DrillsController } from './drills.controller.js';
import { DrillsService } from './drills.service.js';

/** "Chia động từ" and "Ghép câu" (docs/spec/07-content-editor.md, "7c-2, 7c-3"). */
@Module({
  controllers: [DrillsController],
  providers: [DrillsService, LearnerGuard],
})
export class DrillsModule {}
