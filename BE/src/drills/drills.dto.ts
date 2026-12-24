import { ApiProperty } from '@nestjs/swagger';
import type { DrillForm } from './drill-file.js';

export class VerbFormsDto {
  @ApiProperty({ example: 'たべる' })
  dict!: string;

  @ApiProperty({ example: 'たべて' })
  te!: string;

  @ApiProperty({ example: 'たべた' })
  ta!: string;

  @ApiProperty({ example: 'たべない' })
  nai!: string;
}

export class VerbWrongDto {
  @ApiProperty({ type: [String] })
  dict!: string[];

  @ApiProperty({ type: [String], example: ['たべって', 'たべた', 'たべない'] })
  te!: string[];

  @ApiProperty({ type: [String] })
  ta!: string[];

  @ApiProperty({ type: [String] })
  nai!: string[];
}

export class DrillVerbDto {
  @ApiProperty({
    description: 'As in the file, with furigana markup.',
    example: '{食|た}べます',
  })
  masu!: string;

  @ApiProperty({ example: 'たべます' })
  kana!: string;

  @ApiProperty({ example: 'ăn' })
  meaning!: string;

  @ApiProperty({ enum: [1, 2, 3], example: 2 })
  group!: 1 | 2 | 3;

  @ApiProperty({
    type: VerbFormsDto,
    description: 'By rule, with the exceptions of the file.',
  })
  forms!: VerbFormsDto;

  @ApiProperty({
    type: [String],
    enum: ['dict', 'te', 'ta', 'nai'],
    description: 'Forms that do not follow the rules (the Ngoại lệ column).',
    example: [],
  })
  exceptions!: ('dict' | 'te' | 'ta' | 'nai')[];

  @ApiProperty({
    type: VerbWrongDto,
    description: 'Three wrong answers per form: the usual mistakes.',
  })
  wrong!: VerbWrongDto;
}

export class DrillSentenceDto {
  @ApiProperty({
    description:
      'As in the file: tiles separated by single spaces, kanji as {漢字|かな}.',
    example: 'ここ に なまえ を {書|か}いて ください',
  })
  jp!: string;

  @ApiProperty({ example: 'ここ に なまえ を かいて ください' })
  kana!: string;

  @ApiProperty({ example: 'Hãy viết tên vào đây' })
  vi!: string;

  @ApiProperty({ type: [String], description: 'Other right orders, in kana.' })
  alts!: string[];
}

export class DrillPatternDto {
  @ApiProperty({ example: '〜てください' })
  structure!: string;

  @ApiProperty({
    nullable: true,
    type: String,
    example: 'Hãy làm; nhờ vả lịch sự',
  })
  meaning!: string | null;

  @ApiProperty({ type: [DrillSentenceDto] })
  sentences!: DrillSentenceDto[];
}

export class DrillFormDto {
  @ApiProperty({ enum: ['masu', 'te', 'nai', 'ta', 'dict'] })
  form!: DrillForm;

  @ApiProperty({ type: [DrillPatternDto] })
  patterns!: DrillPatternDto[];
}

export class DrillLessonDto {
  @ApiProperty({ example: 1 })
  no!: number;

  @ApiProperty({
    description: 'The Mẫu line of the lesson.',
    example: 'N1 は N2 です · N も',
  })
  grammar!: string;

  @ApiProperty({ type: [DrillSentenceDto] })
  sentences!: DrillSentenceDto[];
}

export class DrillsDto {
  @ApiProperty({ type: [DrillVerbDto] })
  verbs!: DrillVerbDto[];

  @ApiProperty({
    type: [DrillFormDto],
    description: 'In the order of the file: ます, て, ない, た, từ điển.',
  })
  forms!: DrillFormDto[];

  @ApiProperty({ type: [DrillLessonDto] })
  lessons!: DrillLessonDto[];
}
