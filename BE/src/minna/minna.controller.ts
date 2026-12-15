import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ApiNotFoundResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { MinnaLessonDto } from './minna.dto.js';
import { MinnaService } from './minna.service.js';

@ApiTags('minna')
@Controller('minna/lessons')
export class MinnaController {
  constructor(private readonly minna: MinnaService) {}

  @Get()
  @ApiOkResponse({
    type: [MinnaLessonDto],
    description: 'Every lesson with its words, in textbook order.',
  })
  findAll(): Promise<MinnaLessonDto[]> {
    return this.minna.findAll();
  }

  @Get(':no')
  @ApiOkResponse({ type: MinnaLessonDto })
  @ApiNotFoundResponse()
  findOne(@Param('no', ParseIntPipe) no: number): Promise<MinnaLessonDto> {
    return this.minna.findOne(no);
  }
}
