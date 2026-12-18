import { ApiProperty } from '@nestjs/swagger';
import type { LessonKind } from './lesson.entity.js';

export class CourseDto {
  @ApiProperty({ example: 'ja-vi' })
  code: string;

  @ApiProperty({ example: 'Tiếng Nhật' })
  name: string;

  @ApiProperty({ description: 'Language being learned.', example: 'ja' })
  targetLang: string;

  @ApiProperty({
    description: 'Language of the UI and of word meanings.',
    example: 'vi',
  })
  uiLang: string;
}

export class WordDto {
  @ApiProperty({
    description: 'Stable id; saved progress is keyed by it.',
    example: 0,
  })
  id: number;

  @ApiProperty({
    description: 'Order within the lesson (not the group), from 0.',
  })
  position: number;

  @ApiProperty({
    description: 'The written word, with furigana markup {漢字|かな}.',
    example: '{私|わたし}',
  })
  markup: string;

  @ApiProperty({ type: String, nullable: true, example: 'watashi' })
  romaji: string | null;

  @ApiProperty({
    description: "Meaning, in the course's UI language.",
    example: 'tôi',
  })
  meaning: string;

  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Recorded pronunciation, if any.',
  })
  audioUrl: string | null;

  @ApiProperty({
    type: String,
    nullable: true,
    description: 'A short note, such as how a counting word is read.',
  })
  note: string | null;

  @ApiProperty({
    description:
      'An irregular reading (ついたち for the 1st), flagged for learners.',
  })
  irregular: boolean;
}

export class LessonGroupDto {
  @ApiProperty()
  id: number;

  @ApiProperty({ description: 'Order within the lesson, from 0.' })
  position: number;

  @ApiProperty({ example: 'Xưng hô' })
  name: string;

  @ApiProperty({ type: [WordDto], description: 'Words in textbook order.' })
  words: WordDto[];
}

export class LessonDto {
  @ApiProperty()
  id: number;

  @ApiProperty({ description: 'Lesson number in the textbook.', example: 1 })
  no: number;

  @ApiProperty({ example: 'Giới thiệu bản thân' })
  title: string;

  @ApiProperty({
    enum: ['lesson', 'topic'],
    description:
      "A textbook lesson, or a topic such as 'Số đếm' (no from 100).",
  })
  kind: LessonKind;

  @ApiProperty({ type: [LessonGroupDto] })
  groups: LessonGroupDto[];

  @ApiProperty({
    type: () => [PatternDto],
    description: 'Sentence patterns, in lesson order (spec 07, 7c).',
  })
  patterns: PatternDto[];
}

export class PatternExampleDto {
  @ApiProperty({ example: 'わたしは がくせいです' })
  jp: string;

  @ApiProperty({ example: 'watashi wa gakusei desu' })
  romaji: string;

  @ApiProperty({ example: 'Tôi là sinh viên.' })
  vi: string;
}

export class PatternDto {
  @ApiProperty()
  id: number;

  @ApiProperty({ description: 'Order within the lesson, from 0.' })
  position: number;

  @ApiProperty({
    description: 'Kana and placeholders (N1, V, A).',
    example: 'N1 は N2 です',
  })
  structure: string;

  @ApiProperty({ example: 'N1 là N2' })
  meaning: string;

  @ApiProperty({ type: String, nullable: true })
  note: string | null;

  @ApiProperty({ type: [PatternExampleDto] })
  examples: PatternExampleDto[];
}
