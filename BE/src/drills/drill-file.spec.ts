import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  cellsOf,
  parseFormFile,
  parseLessonFile,
  sentenceProblem,
} from './drill-file.js';

const FORM_FILE = `# Mẫu câu theo thể động từ

## Động từ

| Thể ます | Nhóm | Nghĩa | Ngoại lệ |
|---|---|---|---|
| {食|た}べます | 2 | ăn | |
| {行|い}きます | 1 | đi | て: いって · た: いった |
| {書|か}きます | 1 | viết | |
| たべます | 2 | ăn | |
| のみます | 4 | uống | |

## Thể て

| Mẫu | Nghĩa | Câu | Dịch | Câu đúng khác |
|---|---|---|---|---|
| 〜てください | Hãy làm | ここ に なまえ を {書|か}いて ください | Hãy viết tên vào đây | なまえ を ここ に {書|か}いて ください |
| 〜てください | Hãy làm | ちょっと まって ください | Xin chờ một chút | |
| 〜ています | Đang làm | わたし は ごはん を {食|た}べて います。 | Tôi đang ăn | |
| 〜ています | Đang làm | わたし は ごはん を {食|た}べて います | Tôi đang ăn | わたし は {食|た}べて います |
`;

const LESSON_FILE = `# Câu ghép theo bài

## Bài 1
Mẫu: N1 は N2 です · N も

| Câu | Dịch | Câu đúng khác |
|---|---|---|
| わたし は ベトナム じん です | Tôi là người Việt Nam | |
| やまださん は ABC の しゃいん です | Anh Yamada là nhân viên công ty ABC | |

## Bài 2

| Câu | Dịch | Câu đúng khác |
|---|---|---|
| これ は {私|わたし} の パソコン です | Đây là máy tính của tôi | |
`;

describe('cellsOf', () => {
  it('does not split on the | of a furigana markup', () => {
    expect(cellsOf('| {食|た}べます | 2 | ăn | |')).toEqual([
      '{食|た}べます',
      '2',
      'ăn',
      '',
    ]);
  });
});

describe('sentenceProblem', () => {
  it('accepts kana tiles separated by single spaces, with furigana markup', () => {
    expect(sentenceProblem('わたし は {会社員|かいしゃいん} です')).toBeNull();
  });

  it('rejects punctuation, double spaces, kanji without a reading and Latin', () => {
    expect(sentenceProblem('わたし は がくせい です。')).toMatch(/dấu câu/);
    expect(sentenceProblem('わたし  は')).toMatch(/dấu cách/);
    expect(sentenceProblem('わたし は 会社員 です')).toMatch(/Hán/);
    expect(sentenceProblem('わたし は 食（た）べます')).toMatch(/kiểu cũ/);
    expect(sentenceProblem('ABC の しゃいん')).toMatch(/kana/);
  });
});

describe('parseFormFile', () => {
  const parsed = parseFormFile(FORM_FILE);

  it('reads the verbs, conjugated with their exceptions', () => {
    expect(parsed.verbs.map((v) => v.kana)).toEqual([
      'たべます',
      'いきます',
      'かきます',
    ]);
    expect(parsed.verbs[1]).toMatchObject({
      masu: '{行|い}きます',
      group: 1,
      forms: { dict: 'いく', te: 'いって', ta: 'いった', nai: 'いかない' },
    });
  });

  it('skips a duplicate verb and a group that is not 1, 2 or 3', () => {
    expect(parsed.skipped.map((s) => s.line)).toEqual(
      expect.arrayContaining([10, 11]),
    );
  });

  // Both rows of 〜ています are skipped, so the pattern is left out.
  it('groups the rows of one pattern, with the other right orders in kana', () => {
    expect(
      parsed.sets.map((s) => [s.form, s.structure, s.sentences.length]),
    ).toEqual([['te', '〜てください', 2]]);
    expect(parsed.sets[0].sentences[0]).toMatchObject({
      jp: 'ここ に なまえ を {書|か}いて ください',
      kana: 'ここ に なまえ を かいて ください',
      alts: ['なまえ を ここ に かいて ください'],
    });
  });

  it('skips punctuation and another order made of other tiles', () => {
    const reasons = parsed.skipped.map((s) => s.reason).join('\n');
    expect(reasons).toMatch(/dấu câu/);
    expect(reasons).toMatch(/không cùng bộ thẻ/);
  });

  it('warns about a sentence without a verb of the table', () => {
    // まちます is not in the table above.
    expect(parsed.warnings.map((w) => w.text)).toEqual([
      'ちょっと まって ください',
    ]);
  });
});

describe('parseLessonFile', () => {
  const parsed = parseLessonFile(LESSON_FILE);

  it('reads the lessons, their Mẫu line and sentences', () => {
    expect(
      parsed.sets.map((s) => [s.lessonNo, s.structure, s.sentences.length]),
    ).toEqual([
      [1, 'N1 は N2 です · N も', 1],
      [2, '', 1],
    ]);
    expect(parsed.sets[1].sentences[0].kana).toBe(
      'これ は わたし の パソコン です',
    );
  });

  it('skips a sentence with a Latin tile', () => {
    expect(parsed.skipped.map((s) => s.line)).toEqual([9]);
  });
});

// The files in the repo follow the conventions: nothing skipped (spec: "Nghiệm thu").
const dictionary = join(import.meta.dirname, '../../../dictionary');
describe.runIf(existsSync(join(dictionary, 'verbs/Mau-cau-theo-the.md')))(
  'the files in dictionary/',
  () => {
    it('reads Mau-cau-theo-the.md whole', () => {
      const parsed = parseFormFile(
        readFileSync(join(dictionary, 'verbs/Mau-cau-theo-the.md'), 'utf8'),
      );
      expect(parsed.skipped).toEqual([]);
      expect(parsed.warnings).toEqual([]);
      expect(parsed.verbs.length).toBeGreaterThan(40);
    });

    it('reads every file of sentences/ whole', () => {
      const folder = join(dictionary, 'sentences');
      for (const f of readdirSync(folder).filter((x) => x.endsWith('.md')))
        expect(
          parseLessonFile(readFileSync(join(folder, f), 'utf8')).skipped,
        ).toEqual([]);
    });
  },
);
