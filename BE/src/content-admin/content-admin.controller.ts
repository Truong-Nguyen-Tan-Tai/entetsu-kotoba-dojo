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
import { EditorGuard } from '../auth/editor.guard.js';
import { ApiException } from '../common/api-exception.js';
import type { AuthUser } from '../auth/auth-user.js';
import {
  AdminGroupDto,
  AdminLessonDto,
  AdminPatternDto,
  AdminWordDto,
  CreateLessonRequestDto,
  CreatePatternRequestDto,
  CreateWordRequestDto,
  GroupRequestDto,
  UpdateLessonRequestDto,
  UpdatePatternRequestDto,
  UpdateWordRequestDto,
} from './content-admin.dto.js';
import {
  type CreateLesson,
  createLessonSchema,
  type CreatePattern,
  createPatternSchema,
  type CreateWord,
  createWordSchema,
  type GroupBody,
  groupSchema,
  idSchema,
  type UpdateLesson,
  updateLessonSchema,
  type UpdatePattern,
  updatePatternSchema,
  type UpdateWord,
  updateWordSchema,
} from './content-admin.schemas.js';
import { ContentAdminService } from './content-admin.service.js';

/**
 * The content editor's API (docs/spec/07-content-editor.md). Admins, and everyone signed in
 * while `CONTENT_EDIT_OPEN=1` (`EditorGuard`); new lessons, publishing, renaming and hiding
 * words are for admins only (`AdminGuard`, "Mở soạn bài").
 */
@ApiTags('admin')
@ApiForbiddenResponse({ description: 'FORBIDDEN: not allowed to this user.' })
@UseGuards(EditorGuard)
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
  @UseGuards(AdminGuard)
  @ApiBody({ type: CreateLessonRequestDto })
  @ApiCreatedResponse({ type: AdminLessonDto, description: 'A draft.' })
  createLesson(
    @Body({ schema: createLessonSchema }) body: CreateLesson,
  ): Promise<AdminLessonDto> {
    return this.editor.createLesson(body);
  }

  @Patch('lessons/:id')
  @UseGuards(AdminGuard)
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
  @UseGuards(AdminGuard)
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
    if (body.isActive !== undefined && user.role !== 'admin') {
      throw new ApiException(403, 'FORBIDDEN', 'Chỉ quản trị viên được ẩn từ');
    }
    return this.editor.updateWord(id, body, user.id);
  }

  @Post('patterns')
  @ApiBody({ type: CreatePatternRequestDto })
  @ApiCreatedResponse({ type: AdminPatternDto })
  @ApiNotFoundResponse({ description: 'No such lesson.' })
  createPattern(
    @Body({ schema: createPatternSchema }) body: CreatePattern,
    @CurrentUser() user: AuthUser,
  ): Promise<AdminPatternDto> {
    return this.editor.createPattern(body, user.id);
  }

  @Patch('patterns/:id')
  @ApiBody({ type: UpdatePatternRequestDto })
  @ApiOkResponse({ type: AdminPatternDto })
  @ApiNotFoundResponse()
  updatePattern(
    @Param('id', { schema: idSchema }) id: number,
    @Body({ schema: updatePatternSchema }) body: UpdatePattern,
    @CurrentUser() user: AuthUser,
  ): Promise<AdminPatternDto> {
    if (body.isActive !== undefined && user.role !== 'admin') {
      throw new ApiException(
        403,
        'FORBIDDEN',
        'Chỉ quản trị viên được ẩn mẫu câu',
      );
    }
    return this.editor.updatePattern(id, body, user.id);
  }
}
