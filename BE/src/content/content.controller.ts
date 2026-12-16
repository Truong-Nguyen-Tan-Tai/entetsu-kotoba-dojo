import { Controller, Get, Param } from '@nestjs/common';
import { ApiNotFoundResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CourseDto, LessonDto } from './content.dto.js';
import { ContentService } from './content.service.js';

@ApiTags('content')
@Controller('courses')
export class ContentController {
  constructor(private readonly content: ContentService) {}

  @Get()
  @ApiOkResponse({ type: [CourseDto] })
  findCourses(): Promise<CourseDto[]> {
    return this.content.findCourses();
  }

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
