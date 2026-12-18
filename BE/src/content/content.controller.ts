import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { Authenticate } from '@nestjs/authentication';
import { LearnerGuard } from '../auth/learner.guard.js';
import { ApiNotFoundResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CourseDto, LessonDto } from './content.dto.js';
import { ContentService } from './content.service.js';

/**
 * The learning content. Open to anyone while `PUBLIC_LEARNING=1`, else for signed-in users
 * (docs/spec/08-public-learning.md): the session is read when there is one, and `LearnerGuard` decides.
 */
@ApiTags('content')
@UseGuards(LearnerGuard)
@Controller('courses')
export class ContentController {
  constructor(private readonly content: ContentService) {}

  @Authenticate({ optional: true })
  @Get()
  @ApiOkResponse({ type: [CourseDto] })
  findCourses(): Promise<CourseDto[]> {
    return this.content.findCourses();
  }

  @Authenticate({ optional: true })
  @Get(':code/lessons')
  @ApiOkResponse({
    type: [LessonDto],
    description:
      'Every lesson of the course with its groups and words, in textbook order.',
  })
  @ApiNotFoundResponse({ description: 'No active course with this code.' })
  findLessons(@Param('code') code: string): Promise<LessonDto[]> {
    return this.content.findLessons(code);
  }
}
