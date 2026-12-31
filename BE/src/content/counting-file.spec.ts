import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseCountingFile, planCounting } from './counting-file.js';

const table = (rows: string) =>
  `# x\n\n## Ngày\n\n| Nghĩa | Kana | ⚠ | Ghi chú |\n|---|---|---|---|\n${rows}\n`;

describe('parseCountingFile', () => {
  it('reads groups, the ⚠ mark and the note', () => {
    expect(
      parseCountingFile(
        table('| ngày 1 | ついたち | ⚠ | abc |\n| ngày 3 | みっか | | |'),
      ),
    ).toEqual([
      {
        group: 'Ngày',
        meaning: 'ngày 1',
        kana: 'ついたち',
        irregular: true,
        note: 'abc',
      },
      {
        group: 'Ngày',
        meaning: 'ngày 3',
        kana: 'みっか',
        irregular: false,
        note: null,
      },
    ]);
  });

  it.each([
    ['kanji', '| ngày 1 | 一日 | | |'],
    ['a repeated kana', '| a | みっか | | |\n| b | みっか | | |'],
    ['a repeated meaning', '| a | みっか | | |\n| A | よっか | | |'],
    ['a missing column', '| a | みっか | |'],
  ])('refuses %s', (_, rows) => {
    expect(() => parseCountingFile(table(rows))).toThrow(/^Line/);
  });

  it('accepts the file in dictionary/', () => {
    const words = parseCountingFile(
      readFileSync(
        join(import.meta.dirname, '../../../dictionary/counting/So-dem.md'),
        'utf8',
      ),
    );
    const of = (g: string) => words.filter((w) => w.group === g);
    expect(new Set(words.map((w) => w.group)).size).toBe(29);
    expect(of('Ngày')).toHaveLength(33);
    expect(
      of('Phút')
        .filter((w) => w.irregular)
        .map((w) => w.meaning),
    ).toEqual([
      '1 phút',
      '3 phút',
      '4 phút',
      '6 phút',
      '8 phút',
      '10 phút',
      '30 phút',
      'mấy phút',
    ]);
  });
});

describe('planCounting', () => {
  it('skips words the topic has, by kana or by meaning', () => {
    const words = parseCountingFile(
      table(
        '| ngày 1 | ついたち | | |\n| ngày 2 | ふつか | | |\n| ngày 3 | みっか | | |',
      ),
    );
    const { add, skip } = planCounting(words, [
      { kana: 'ついたち', meaning: 'mùng 1' },
      { kana: 'x', meaning: 'Ngày 2' },
    ]);
    expect(add.map((w) => w.kana)).toEqual(['みっか']);
    expect(skip).toHaveLength(2);
  });
});
