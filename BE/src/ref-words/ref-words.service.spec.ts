import { describe, expect, it, vi } from 'vitest';
import type { DataSource } from 'typeorm';
import { RefWordsService } from './ref-words.service.js';

const kaisha = {
  kana: 'かいしゃ',
  romaji: 'kaisha',
  meaning: 'Công ty',
  level: 'N5',
  topic: 'Công ty & văn phòng',
};

function service(found: unknown[], loaded = true) {
  const query = vi.fn((sql: string) =>
    Promise.resolve(sql.startsWith('SELECT 1') ? (loaded ? [1] : []) : found),
  );
  return {
    query,
    refWords: new RefWordsService({ query } as unknown as DataSource),
  };
}

describe('RefWordsService', () => {
  it('searches the meaning without tone marks, the romaji and the kana', async () => {
    const { refWords, query } = service([kaisha]);
    expect(await refWords.search('  Công Ty ')).toEqual({
      loaded: true,
      words: [kaisha],
    });
    expect(query.mock.calls[0][1]).toEqual([
      '%cong ty%',
      'congty%',
      'Công Ty%',
      'cong ty',
      'cong ty%',
    ]);
  });

  it('searches % and _ as they are', async () => {
    const { refWords, query } = service([]);
    await refWords.search('50%');
    expect(query.mock.calls[0][1][0]).toBe('%50\\%%');
  });

  it('tells whether the list was imported when nothing matches', async () => {
    expect(await service([], true).refWords.search('xyz')).toEqual({
      loaded: true,
      words: [],
    });
    expect(await service([], false).refWords.byKana('かいしゃ')).toEqual({
      loaded: false,
      words: [],
    });
  });

  it('finds the words written with a kana', async () => {
    const { refWords, query } = service([kaisha]);
    expect((await refWords.byKana('かいしゃ')).words).toEqual([kaisha]);
    expect(query.mock.calls[0][1]).toEqual(['かいしゃ']);
    expect(query).toHaveBeenCalledTimes(1);
  });
});
