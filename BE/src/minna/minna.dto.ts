import { ApiProperty } from '@nestjs/swagger';

export class MinnaWordDto {
  @ApiProperty({
    description: 'Stable id; the frontend keys saved progress by it.',
  })
  id: number;

  @ApiProperty({
    description: 'Japanese with furigana markup {漢字|かな}.',
    example: '{私|わたし}',
  })
  markup: string;

  @ApiProperty({ example: 'watashi' })
  romaji: string;

  @ApiProperty({ description: 'Vietnamese meaning.', example: 'tôi' })
  meaning: string;

  @ApiProperty({ description: "Index into the lesson's groups." })
  group: number;
}

export class MinnaLessonDto {
  @ApiProperty({ description: 'Lesson number in the textbook.', example: 1 })
  no: number;

  @ApiProperty({ example: 'Giới thiệu bản thân' })
  title: string;

  @ApiProperty({ type: [String] })
  groups: string[];

  @ApiProperty({
    type: [MinnaWordDto],
    description: 'Words in textbook order.',
  })
  words: MinnaWordDto[];
}
