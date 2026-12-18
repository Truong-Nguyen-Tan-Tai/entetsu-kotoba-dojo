import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { WordDto } from '../content/content.dto.js';
import type { LessonKind, LessonStatus } from '../content/lesson.entity.js';

// Shapes of the editor's API (docs/spec/07-content-editor.md). Request bodies are validated
// by the zod schemas in content-admin.schemas.ts; these classes describe them for OpenAPI.

export class AdminWordDto extends WordDto {
  @ApiProperty()
  groupId: number;

  @ApiProperty({ description: 'False when hidden from learners.' })
  isActive: boolean;
}

export class AdminGroupDto {
  @ApiProperty()
  id: number;

  @ApiProperty({ description: 'Order within the lesson, from 0.' })
  position: number;

  @ApiProperty({ example: 'Nghề nghiệp' })
  name: string;

  @ApiProperty({
    type: [AdminWordDto],
    description: 'Every word, hidden ones included, in lesson order.',
  })
  words: AdminWordDto[];
}

export class AdminLessonDto {
  @ApiProperty()
  id: number;

  @ApiProperty({ example: 4 })
  no: number;

  @ApiProperty({ example: 'Thời gian' })
  title: string;

  @ApiProperty({ enum: ['lesson', 'topic'] })
  kind: LessonKind;

  @ApiProperty({ enum: ['draft', 'published'] })
  status: LessonStatus;

  @ApiProperty({ type: [AdminGroupDto] })
  groups: AdminGroupDto[];
}

export class CreateLessonRequestDto {
  @ApiProperty({ example: 'ja-vi' })
  courseCode: string;

  @ApiPropertyOptional({ enum: ['lesson', 'topic'], default: 'lesson' })
  kind?: LessonKind;

  @ApiProperty({ example: 'Thời gian' })
  title: string;
}

export class UpdateLessonRequestDto {
  @ApiPropertyOptional()
  title?: string;

  @ApiPropertyOptional({ enum: ['draft', 'published'] })
  status?: LessonStatus;
}

export class GroupRequestDto {
  @ApiProperty({ example: 'Thời gian' })
  name: string;
}

export class CreateWordRequestDto {
  @ApiProperty()
  lessonId: number;

  @ApiProperty()
  groupId: number;

  @ApiProperty({
    example: 'かいしゃ',
    description: 'Kana only; the romaji is made from it.',
  })
  kana: string;

  @ApiProperty({ example: 'công ty' })
  meaning: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  note?: string | null;

  @ApiPropertyOptional()
  irregular?: boolean;
}

export class UpdateWordRequestDto {
  @ApiPropertyOptional({ description: 'Not for words written with kanji.' })
  kana?: string;

  @ApiPropertyOptional()
  meaning?: string;

  @ApiPropertyOptional({ description: 'A group of the same lesson.' })
  groupId?: number;

  @ApiPropertyOptional({ type: String, nullable: true })
  note?: string | null;

  @ApiPropertyOptional()
  irregular?: boolean;

  @ApiPropertyOptional({ description: 'False hides the word from learners.' })
  isActive?: boolean;
}
