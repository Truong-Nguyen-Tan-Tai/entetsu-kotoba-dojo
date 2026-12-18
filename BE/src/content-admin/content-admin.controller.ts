import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import {
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AdminGuard } from '../auth/admin.guard.js';
import type { AuthUser } from '../auth/auth-user.js';
import {
  AdminGroupDto,
  AdminLessonDto,
  AdminWordDto,
  CreateLessonRequestDto,
  CreateWordRequestDto,
  GroupRequestDto,
  UpdateLessonRequestDto,
  UpdateWordRequestDto,
} from './content-admin.dto.js';
import {
  type CreateLesson,
  createLessonSchema,
  type CreateWord,
  createWordSchema,
  type GroupBody,
  groupSchema,
  idSchema,
  type UpdateLesson,
  updateLessonSchema,
  type UpdateWord,
  updateWordSchema,
} from './content-admin.schemas.js';
import { ContentAdminService } from './content-admin.service.js';

/** The content editor's API (docs/spec/07-content-editor.md). Admins only. */
@ApiTags('admin')
@ApiForbiddenResponse({ description: 'FORBIDDEN: not an admin.' })
@UseGuards(AdminGuard)
@Controller('admin')
export class ContentAdminController {
  constructor(private readonly editor: ContentAdminService) {}

  @Get('courses/:code/lessons')
  @ApiOkResponse({ type: [AdminLessonDto] })
  @ApiNotFoundResponse()
  findLessons(@Param('code') code: string): Promise<AdminLessonDto[]> {
    return this.editor.findLessons(code);
  }

  @Post('lessons')
  @ApiBody({ type: CreateLessonRequestDto })
  @ApiCreatedResponse({ type: AdminLessonDto, description: 'A draft.' })
  createLesson(
    @Body({ schema: createLessonSchema }) body: CreateLesson,
  ): Promise<AdminLessonDto> {
    return this.editor.createLesson(body);
  }

  @Patch('lessons/:id')
  @ApiBody({ type: UpdateLessonRequestDto })
  @ApiOkResponse({ type: AdminLessonDto })
  @ApiNotFoundResponse()
  updateLesson(
    @Param('id', { schema: idSchema }) id: number,
    @Body({ schema: updateLessonSchema }) body: UpdateLesson,
  ): Promise<AdminLessonDto> {
    return this.editor.updateLesson(id, body);
  }

  @Post('lessons/:id/groups')
  @ApiBody({ type: GroupRequestDto })
  @ApiCreatedResponse({ type: AdminGroupDto })
  @ApiNotFoundResponse()
  createGroup(
    @Param('id', { schema: idSchema }) lessonId: number,
    @Body({ schema: groupSchema }) body: GroupBody,
  ): Promise<AdminGroupDto> {
    return this.editor.createGroup(lessonId, body.name);
  }

  @Patch('groups/:id')
  @ApiBody({ type: GroupRequestDto })
  @ApiOkResponse({ type: AdminGroupDto })
  @ApiNotFoundResponse()
  updateGroup(
    @Param('id', { schema: idSchema }) id: number,
    @Body({ schema: groupSchema }) body: GroupBody,
  ): Promise<AdminGroupDto> {
    return this.editor.updateGroup(id, body.name);
  }

  @Post('words')
  @ApiBody({ type: CreateWordRequestDto })
  @ApiCreatedResponse({ type: AdminWordDto })
  @ApiNotFoundResponse({ description: 'No such group in this lesson.' })
  @ApiConflictResponse({
    description: 'WORD_DUPLICATE: same kana in the lesson.',
  })
  createWord(
    @Body({ schema: createWordSchema }) body: CreateWord,
    @CurrentUser() user: AuthUser,
  ): Promise<AdminWordDto> {
    return this.editor.createWord(body, user.id);
  }

  @Patch('words/:id')
  @ApiBody({ type: UpdateWordRequestDto })
  @ApiOkResponse({ type: AdminWordDto })
  @ApiNotFoundResponse()
  @ApiConflictResponse({
    description:
      'WORD_DUPLICATE, or WORD_HAS_KANJI when changing the kana of a kanji word.',
  })
  updateWord(
    @Param('id', { schema: idSchema }) id: number,
    @Body({ schema: updateWordSchema }) body: UpdateWord,
    @CurrentUser() user: AuthUser,
  ): Promise<AdminWordDto> {
    return this.editor.updateWord(id, body, user.id);
  }
}
