import { Controller, Get, UseGuards } from '@nestjs/common';
import { Authenticate } from '@nestjs/authentication';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { LearnerGuard } from '../auth/learner.guard.js';
import { DrillsDto } from './drills.dto.js';
import { DrillsService } from './drills.service.js';

/**
 * The drills of the "Ngữ pháp" page (docs/spec/07-content-editor.md, "7c-2, 7c-3"). Open like the
 * learning content: anyone while `PUBLIC_LEARNING=1`, else signed-in users (`LearnerGuard`).
 */
@ApiTags('content')
@UseGuards(LearnerGuard)
@Controller('drills')
export class DrillsController {
  constructor(private readonly drills: DrillsService) {}

  @Authenticate({ optional: true })
  @Get()
  @ApiOkResponse({
    type: DrillsDto,
    description:
      'Verbs with their forms and wrong answers, patterns by form, sentences by lesson. Empty before `drill:import`.',
  })
  findAll(): Promise<DrillsDto> {
    return this.drills.findAll();
  }
}
