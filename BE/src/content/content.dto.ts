import { ApiProperty } from '@nestjs/swagger';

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

  @ApiProperty({ type: [LessonGroupDto] })
  groups: LessonGroupDto[];
}
