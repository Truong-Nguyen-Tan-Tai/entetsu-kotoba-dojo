import { isKanaText } from '../content/kana.js';

/**
 * Reading the owner's word lists (docs/spec/07-content-editor.md, 7a+): Markdown files with
 * tables `| Tiếng Việt | Tiếng Nhật | Romaji | Đọc |`, kept out of git. Only the meaning, the
 * kana, the level (from the file name) and the topic (the `##` heading) are taken.
 */
export interface VocabRow {
  level: string;
  topic: string;
  meaning: string;
  kana: string;
}

export interface SkippedRow {
  line: number;
  text: string;
}

const KANJI = /[㐀-鿿々〆ヶ]/u;
const KANJI_RUN = /([㐀-鿿々〆ヶ]+)/u;

/**
 * The kana of a cell written with readings in brackets: `会社（かいしゃ）` → `かいしゃ`,
 * `休み（やすみ）` → `やすみ`, `お待（ま）ちください` → `おまちください`,
 * `申し訳（もうしわけ）ありません` → `もうしわけありません`. The reading replaces the longest
 * stretch before the bracket, starting at a kanji, whose kana fit the reading.
 */
export function kanaOfCell(cell: string): string {
  let out = '';
  let rest = cell.trim();
  for (;;) {
    const m = /[（(]([^）)]*)[）)]/u.exec(rest);
    if (!m) return out + rest;
    const before = rest.slice(0, m.index);
    const reading = m[1].trim();
    const start = readingStart(before, reading);
    out += start < 0 ? before + m[0] : before.slice(0, start) + reading;
    rest = rest.slice(m.index + m[0].length);
  }
}

/** Where in `before` the reading starts, or -1 when it does not fit. */
function readingStart(before: string, reading: string): number {
  for (let start = 0; start < before.length; start++) {
    const part = before.slice(start);
    if (!KANJI.test(part)) return -1;
    const pattern = part
      .split(KANJI_RUN)
      .map((p) => (KANJI.test(p) ? '.+' : escapeRegExp(p)))
      .join('');
    if (new RegExp(`^${pattern}$`, 'u').test(reading)) return start;
  }
  return -1;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** `Công ty` and `cong ty` give the same key: lower case, no tone marks, đ → d. */
export function meaningKey(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** `Tu-vung-N5-….md` → `N5`. */
export function levelOfFile(name: string): string {
  return /N[1-5]/i.exec(name)?.[0].toUpperCase() ?? '';
}

const SEPARATOR = /^\|\s*:?-/;

/** The words of one file, and the table rows that give no kana (to fix in the file). */
export function parseVocabFile(
  name: string,
  text: string,
): { rows: VocabRow[]; skipped: SkippedRow[] } {
  const level = levelOfFile(name);
  const lines = text.split(/\r?\n/);
  const rows: VocabRow[] = [];
  const skipped: SkippedRow[] = [];
  let topic = '';

  lines.forEach((raw, i) => {
    const line = raw.trim();
    if (line.startsWith('## ')) {
      topic = line
        .slice(3)
        .replace(/^\d+\.\s*/, '')
        .trim();
      return;
    }
    // A table row, not its separator, not its header (the row just above a separator).
    if (!line.startsWith('|') || SEPARATOR.test(line)) return;
    if (SEPARATOR.test(lines[i + 1]?.trim() ?? '')) return;

    const cells = line
      .split('|')
      .slice(1, -1)
      .map((c) => c.trim());
    const meaning = cells[0] ?? '';
    const kana = kanaOfCell(cells[1] ?? '');
    if (
      !meaning ||
      meaning.length > 200 ||
      kana.length > 100 ||
      !isKanaText(kana)
    ) {
      skipped.push({ line: i + 1, text: line });
      return;
    }
    rows.push({ level, topic: topic.slice(0, 100), meaning, kana });
  });
  return { rows, skipped };
}
