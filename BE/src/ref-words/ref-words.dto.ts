import { ApiProperty } from '@nestjs/swagger';

export class RefWordDto {
  @ApiProperty({ example: 'かいしゃ' })
  kana!: string;

  @ApiProperty({ example: 'kaisha' })
  romaji!: string;

  @ApiProperty({ example: 'Công ty' })
  meaning!: string;

  @ApiProperty({ example: 'N5' })
  level!: string;

  @ApiProperty({ example: 'Công ty & văn phòng' })
  topic!: string;
}

export class RefWordsDto {
  @ApiProperty({ description: 'False until `npm run vocab:import` has run.' })
  loaded!: boolean;

  @ApiProperty({ type: [RefWordDto] })
  words!: RefWordDto[];
}
