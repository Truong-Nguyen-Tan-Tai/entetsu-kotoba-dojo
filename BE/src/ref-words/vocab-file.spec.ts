import { describe, expect, it } from 'vitest';
import {
  kanaOfCell,
  levelOfFile,
  meaningKey,
  parseVocabFile,
} from './vocab-file.js';

describe('kanaOfCell', () => {
  it.each([
    ['会社（かいしゃ）', 'かいしゃ'],
    ['休み（やすみ）', 'やすみ'],
    ['朝ご飯（あさごはん）', 'あさごはん'],
    ['お客様（おきゃくさま）', 'おきゃくさま'],
    ['バス停（バスてい）', 'バスてい'],
    ['その上（そのうえ）', 'そのうえ'],
    ['注意する（ちゅういする）', 'ちゅういする'],
    ['お待（ま）ちください', 'おまちください'],
    ['よろしくお願い（ねがい）します', 'よろしくおねがいします'],
    ['申し訳（もうしわけ）ありません', 'もうしわけありません'],
    ['少々（しょうしょう）お待（ま）ちください', 'しょうしょうおまちください'],
    ['パソコン', 'パソコン'],
  ])('%s → %s', (cell, kana) => {
    expect(kanaOfCell(cell)).toBe(kana);
  });

  it('leaves a reading that does not fit as it is', () => {
    expect(kanaOfCell('ICカード')).toBe('ICカード');
  });
});

describe('meaningKey', () => {
  it('drops tone marks and case', () => {
    expect(meaningKey('  Công   ty ')).toBe('cong ty');
    expect(meaningKey('Đường')).toBe('duong');
    expect(meaningKey('cong ty')).toBe(meaningKey('Công ty'));
  });
});

describe('parseVocabFile', () => {
  const file = [
    '# Từ vựng',
    '',
    '## 1. Công ty & văn phòng',
    '',
    '| Tiếng Việt | Tiếng Nhật | Romaji | Đọc |',
    '|---|---|---|---|',
    '| Công ty | 会社（かいしゃ） | kaisha | cai-sa |',
    '| Máy tính | パソコン | pasokon | pa-xô-côn |',
    '| Thẻ IC | ICカード | aishī kādo | ai-si-i ca-a-đô |',
    '',
    '## 2. Động từ',
    '',
    '| Nghĩa | Tiếng Nhật |',
    '|---|---|',
    '| Bắt đầu | 始める（はじめる） |',
    '',
    '```',
    '| not | a table |',
    '```',
  ].join('\n');

  it('takes meaning, kana, level and topic, and lists what it skips', () => {
    const { rows, skipped } = parseVocabFile(
      'Tu-vung-N5-phien-am-tieng-Viet.md',
      file,
    );
    expect(rows).toEqual([
      {
        level: 'N5',
        topic: 'Công ty & văn phòng',
        meaning: 'Công ty',
        kana: 'かいしゃ',
      },
      {
        level: 'N5',
        topic: 'Công ty & văn phòng',
        meaning: 'Máy tính',
        kana: 'パソコン',
      },
      { level: 'N5', topic: 'Động từ', meaning: 'Bắt đầu', kana: 'はじめる' },
    ]);
    expect(skipped.map((s) => s.line)).toEqual([9, 18]);
  });

  it('reads the level from the file name', () => {
    expect(levelOfFile('Tu-vung-n3.md')).toBe('N3');
    expect(levelOfFile('words.md')).toBe('');
  });
});
