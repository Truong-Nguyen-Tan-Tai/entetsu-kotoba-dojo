import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { z } from 'zod';
import { EditorGuard } from '../auth/editor.guard.js';
import { ApiException } from '../common/api-exception.js';
import { isKanaText } from '../content/kana.js';
import { RefWordsDto } from './ref-words.dto.js';
import { RefWordsService } from './ref-words.service.js';

const textSchema = z.string().trim().min(1).max(50).optional();
const kanaSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .refine(isKanaText, 'Chỉ nhận hiragana, katakana')
  .optional();

/** The owner's word list, for the content editor (docs/spec/07-content-editor.md, 7a+). For whoever may use the editor. */
@ApiTags('admin')
@ApiForbiddenResponse({
  description: 'FORBIDDEN: the editor is not open to this user.',
})
@UseGuards(EditorGuard)
@Controller('admin/ref-words')
export class RefWordsController {
  constructor(private readonly refWords: RefWordsService) {}

  @Get()
  @ApiQuery({
    name: 'q',
    required: false,
    example: 'cong ty',
    description: 'Meaning (tone marks optional), romaji or kana.',
  })
  @ApiQuery({
    name: 'kana',
    required: false,
    example: 'かいしゃ',
    description: 'Exactly this kana.',
  })
  @ApiOkResponse({ type: RefWordsDto })
  @ApiBadRequestResponse({ description: 'Neither q nor kana.' })
  find(
    @Query('q', { schema: textSchema }) q: string | undefined,
    @Query('kana', { schema: kanaSchema }) kana: string | undefined,
  ): Promise<RefWordsDto> {
    if (kana) return this.refWords.byKana(kana);
    if (q) return this.refWords.search(q);
    throw new ApiException(400, 'VALIDATION_FAILED', 'Thiếu q hoặc kana', {
      errors: [{ field: 'q', message: 'Chưa nhập' }],
    });
  }
}
