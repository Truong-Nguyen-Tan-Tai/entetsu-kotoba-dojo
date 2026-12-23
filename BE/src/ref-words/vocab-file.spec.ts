import { describe, expect, it } from 'vitest';
import {
  alternatives,
  kanaOfCell,
  learnReadings,
  levelOfFile,
  meaningKey,
  mergeSameKana,
  parseVocabFile,
  type VocabRow,
} from './vocab-file.js';

describe('mergeSameKana', () => {
  const row = (level: string, meaning: string, kana: string): VocabRow => ({
    level,
    topic: `topic ${level}`,
    meaning,
    kana,
  });

  it('keeps one row per kana, at the easiest level, with the meanings that differ', () => {
    const { rows, merged } = mergeSameKana([
      row('N3', 'Nghỉ ngơi', 'やすみ'),
      row('N4', 'Công ty', 'かいしゃ'),
      row('N5', 'Ngày nghỉ', 'やすみ'),
      row('N5', 'ngay nghi', 'やすみ'),
    ]);
    expect(rows).toEqual([
      {
        level: 'N5',
        topic: 'topic N5',
        meaning: 'Ngày nghỉ / Nghỉ ngơi',
        kana: 'やすみ',
      },
      row('N4', 'Công ty', 'かいしゃ'),
    ]);
    expect(merged).toEqual([{ kana: 'やすみ', rows: expect.any(Array) }]);
    expect(merged[0].rows).toHaveLength(3);
  });

  it('within one level keeps the file order, and leaves out meanings past 200 characters', () => {
    const long = 'x'.repeat(190);
    const { rows } = mergeSameKana([
      row('N5', 'Cầu', 'はし'),
      row('N5', 'Đũa', 'はし'),
      row('N5', long, 'はし'),
    ]);
    expect(rows).toEqual([row('N5', 'Cầu / Đũa', 'はし')]);
  });

  it('puts rows without a level last', () => {
    const { rows } = mergeSameKana([row('', 'A', 'あ'), row('N4', 'B', 'あ')]);
    expect(rows).toEqual([row('N4', 'B / A', 'あ')]);
  });
});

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

describe('learnReadings and alternatives', () => {
  it('reads kanji without a reading from the other cells of the row', () => {
    const known = learnReadings([
      '行く（いく）',
      '弟（おとうと）',
      'お父（とう）さん',
    ]);
    expect(Object.fromEntries(known)).toEqual({
      行: 'い',
      弟: 'おとうと',
      父: 'とう',
    });
    expect(kanaOfCell('行きます', known)).toBe('いきます');
    expect(kanaOfCell('弟さん', known)).toBe('おとうとさん');
  });

  it('splits spellings and readings written with /', () => {
    expect(alternatives('どうして / なぜ')).toEqual(['どうして', 'なぜ']);
    expect(alternatives('四（よん / し）')).toEqual(['四（よん）', '四（し）']);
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

  it('reads every Japanese column, with the kind of form in the meaning', () => {
    const table = (header: string, ...rows: string[]) =>
      parseVocabFile('N5.md', [header, '|---|', ...rows].join('\n')).rows.map(
        (r) => `${r.kana} ${r.meaning}`,
      );
    expect(
      table(
        '| Số | Tiếng Nhật | Đọc | Số | Tiếng Nhật | Đọc |',
        '| 4 | 四（よん / し） | dôn / si | 1.000 | 千（せん） | xên |',
      ),
    ).toEqual(['よん 4', 'し 4', 'せん 1.000']);
    expect(
      table(
        '| Tiếng Việt | Của mình | Đọc | Kính trọng | Đọc |',
        '| Em trai | 弟（おとうと） | ô-tô-ô-tô | 弟さん | ô-tô-ô-tô-xan |',
      ),
    ).toEqual(['おとうと Em trai', 'おとうとさん Em trai (kính trọng)']);
    expect(
      table(
        '| Tiếng Việt | Thể từ điển | Đọc | Thể ます |',
        '| Sống | 住む（すむ） | xư-mư | 住んでいます |',
      ),
    ).toEqual(['すむ Sống', 'すんでいます Sống (thể ます)']);
    expect(
      table(
        '| Tiếng Việt | Tiếng Nhật | Đọc | Trái nghĩa | Đọc |',
        '| Đắt | 高い（たかい） | ta-ca-i | 安い（やすい） (rẻ) | da-xư-i |',
        '| To | 大きい（おおきい） | ô-ô-ki-i | 小さい（ちいさい） | chi-i-xai |',
      ),
    ).toEqual([
      'たかい Đắt',
      'やすい rẻ',
      'おおきい To',
      'ちいさい trái nghĩa của "To"',
    ]);
    expect(
      table(
        '| Nghĩa | Tôn kính ngữ (尊敬語（そんけいご）) – Đọc |',
        '| Nói | おっしゃる – ốt-sa-rư |',
      ),
    ).toEqual(['おっしゃる Nói (tôn kính ngữ)']);
    expect(
      table(
        '| Hậu tố | Đọc | Dùng khi |',
        '| 〜君（くん） | cưn | Gọi cấp dưới |',
      ),
    ).toEqual(['〜くん Gọi cấp dưới']);
  });

  it('reads the level from the file name', () => {
    expect(levelOfFile('Tu-vung-n3.md')).toBe('N3');
    expect(levelOfFile('words.md')).toBe('');
  });
});
