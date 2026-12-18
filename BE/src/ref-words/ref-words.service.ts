import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { RefWordDto, RefWordsDto } from './ref-words.dto.js';
import { meaningKey } from './vocab-file.js';

/** Results shown under the search box (spec 07, 7a+). */
const LIMIT = 8;
const COLUMNS = '`kana`, `romaji`, `meaning`, `level`, `topic`';

/**
 * Searches the owner's word list (docs/spec/07-content-editor.md, 7a+). Plain SQL on
 * `ref_words`, which only `npm run vocab:import` writes.
 */
@Injectable()
export class RefWordsService {
  constructor(private readonly dataSource: DataSource) {}

  /**
   * By meaning (no tone marks needed), romaji or kana. Exact meaning first, then meanings
   * that start with the text, then the rest; easier levels first within each.
   */
  async search(text: string): Promise<RefWordsDto> {
    const key = meaningKey(text);
    const like = escapeLike(key);
    const romaji = escapeLike(key.replace(/[\s'-]/g, ''));
    const kana = escapeLike(text.trim());
    const words: RefWordDto[] = await this.dataSource.query(
      `SELECT ${COLUMNS} FROM \`ref_words\`
       WHERE \`meaning_key\` LIKE ? OR \`romaji\` LIKE ? OR \`kana\` LIKE ?
       ORDER BY CASE WHEN \`meaning_key\` = ? THEN 0 WHEN \`meaning_key\` LIKE ? THEN 1 ELSE 2 END,
         \`level\` DESC, \`id\`
       LIMIT ${LIMIT}`,
      [`%${like}%`, `${romaji}%`, `${kana}%`, key, `${like}%`],
    );
    return { loaded: words.length > 0 || (await this.loaded()), words };
  }

  /** The words written with exactly this kana. */
  async byKana(kana: string): Promise<RefWordsDto> {
    const words: RefWordDto[] = await this.dataSource.query(
      `SELECT ${COLUMNS} FROM \`ref_words\` WHERE \`kana\` = ? ORDER BY \`level\` DESC, \`id\` LIMIT ${LIMIT}`,
      [kana],
    );
    return { loaded: words.length > 0 || (await this.loaded()), words };
  }

  private async loaded(): Promise<boolean> {
    const rows: unknown[] = await this.dataSource.query(
      'SELECT 1 FROM `ref_words` LIMIT 1',
    );
    return rows.length > 0;
  }
}

/** `%` and `_` typed in the box are searched as they are. */
function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, '\\$&');
}
