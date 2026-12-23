import { isKanaText } from '../content/kana.js';

/**
 * Reading the owner's word lists (docs/spec/07-content-editor.md, 7a+): Markdown files with
 * tables, kept out of git. Only the meaning, the kana, the level (from the file name) and the
 * topic (the `##` heading) are taken; romaji and the Vietnamese "Đọc" columns are not.
 *
 * Each table's header says what its columns are: a meaning column (`Tiếng Việt`, `Số`,
 * `Nghĩa`…), reading columns (`Đọc`, `Romaji`, skipped) and Japanese columns, possibly several
 * (`Tiếng Nhật`, `Kính trọng`, `Thể ます`, `Trái nghĩa`…). Every Japanese cell gives words.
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
const KANJI_RUNS = /[㐀-鿿々〆ヶ]+/gu;
const BRACKET = /[（(]([^）)]*)[）)]/u;

/**
 * The kana of a cell written with readings in brackets: `会社（かいしゃ）` → `かいしゃ`,
 * `休み（やすみ）` → `やすみ`, `お待（ま）ちください` → `おまちください`,
 * `申し訳（もうしわけ）ありません` → `もうしわけありません`. The reading replaces the longest
 * stretch before the bracket, starting at a kanji, whose kana fit the reading. Kanji left
 * without a reading are read with `known` (learnt from the other cells of the row), if there.
 */
export function kanaOfCell(
  cell: string,
  known: ReadonlyMap<string, string> = new Map(),
): string {
  let out = '';
  walk(cell, {
    text: (t) => (out += t),
    reading: (_part, reading) => (out += reading),
  });
  return out.replace(KANJI_RUNS, (run) => known.get(run) ?? run);
}

/**
 * What each kanji of a row reads, from its cells with one kanji run per bracket:
 * `行く（いく）` → 行 = い, `弟（おとうと）` → 弟 = おとうと. Lets `行きます`, `弟さん` be read.
 */
export function learnReadings(cells: string[]): Map<string, string> {
  const known = new Map<string, string>();
  for (const cell of cells) {
    walk(cell, {
      text: () => {},
      reading: (part, reading) => {
        const pieces = part.split(KANJI_RUN);
        if (pieces.length !== 3) return; // not exactly one kanji run
        const [before, run, after] = pieces;
        if (!reading.startsWith(before) || !reading.endsWith(after)) return;
        const own = reading.slice(before.length, reading.length - after.length);
        if (own && !known.has(run)) known.set(run, own);
      },
    });
  }
  return known;
}

/** Goes through a cell: plain text, and each stretch read by a bracket. */
function walk(
  cell: string,
  on: {
    text: (text: string) => void;
    reading: (part: string, reading: string) => void;
  },
): void {
  let rest = cell.trim();
  for (;;) {
    const m = BRACKET.exec(rest);
    if (!m) {
      on.text(rest);
      return;
    }
    const before = rest.slice(0, m.index);
    const reading = m[1].trim();
    const start = readingStart(before, reading);
    if (start < 0) on.text(before + m[0]);
    else {
      on.text(before.slice(0, start));
      on.reading(before.slice(start), reading);
    }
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

/**
 * The spellings in a cell: `どうして / なぜ` → both, `四（よん / し）` → `四（よん）`, `四（し）`,
 * `早い / 速い（はやい）` → both written forms (the first is read only if the row knows 早).
 */
export function alternatives(cell: string): string[] {
  const m = /[（(]([^）)]*\/[^）)]*)[）)]/u.exec(cell);
  if (m) {
    return m[1]
      .split('/')
      .flatMap((r) =>
        alternatives(
          `${cell.slice(0, m.index)}（${r.trim()}）${cell.slice(m.index + m[0].length)}`,
        ),
      );
  }
  return cell
    .split('/')
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * A Japanese cell without what is not Japanese: a Vietnamese note in half-width brackets
 * (`安い（やすい） (rẻ)` → note `rẻ`), a reading after a dash (`なさる – na-xa-rư`), bold marks.
 */
function cleanCell(cell: string): { text: string; note: string } {
  let note = '';
  const text = cell
    .replace(/\*\*/g, '')
    .split(/\s[–-]\s/)[0]
    .replace(/\s*\(([^()]*[A-Za-zÀ-ỹ][^()]*)\)/gu, (_m, n: string) => {
      note ||= n.trim();
      return '';
    })
    .trim();
  return { text, note };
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

/** A kana that was on the lists more than once, and the meanings it had. */
export interface MergedKana {
  kana: string;
  rows: VocabRow[];
}

const MEANING_SEPARATOR = ' / ';

/**
 * One row per kana. The row kept has the easiest level (N5 before N4 before N3) and, within
 * a level, comes first in the files; the meanings that differ (`meaningKey`) are joined with
 * ` / `, easiest first, so a search by any of them still finds the word. Meanings that would
 * pass the 200 characters of the column are left out.
 */
export function mergeSameKana(rows: VocabRow[]): {
  rows: VocabRow[];
  merged: MergedKana[];
} {
  const byKana = new Map<string, VocabRow[]>();
  for (const r of rows) {
    const same = byKana.get(r.kana);
    if (same) same.push(r);
    else byKana.set(r.kana, [r]);
  }

  const out: VocabRow[] = [];
  const merged: MergedKana[] = [];
  for (const [kana, same] of byKana) {
    if (same.length === 1) {
      out.push(same[0]);
      continue;
    }
    // Stable sort: rows of one level keep their file order. `N5` > `N3`; no level goes last.
    const sorted = [...same].sort((a, b) =>
      a.level === b.level ? 0 : a.level > b.level ? -1 : 1,
    );
    const meanings: string[] = [];
    const keys = new Set<string>();
    for (const r of sorted) {
      const key = meaningKey(r.meaning);
      if (keys.has(key)) continue;
      const joined = [...meanings, r.meaning].join(MEANING_SEPARATOR);
      if (joined.length > 200) continue;
      keys.add(key);
      meanings.push(r.meaning);
    }
    out.push({ ...sorted[0], meaning: meanings.join(MEANING_SEPARATOR) });
    merged.push({ kana, rows: same });
  }
  return { rows: out, merged };
}

/** `Tu-vung-N5-….md` → `N5`. */
export function levelOfFile(name: string): string {
  return /N[1-5]/i.exec(name)?.[0].toUpperCase() ?? '';
}

type Role =
  | { kind: 'meaning' }
  | { kind: 'skip' }
  /** `label`: added to the meaning for a second form (`kính trọng`); `antonym`: its own note is the meaning. */
  | { kind: 'japanese'; label: string; antonym: boolean };

const MEANING_HEADERS = new Set([
  'tieng viet',
  'nghia',
  'so',
  'ten',
  'ho',
  'dung khi',
  'y nghia',
]);
const SKIP_HEADERS = new Set(['doc', 'romaji', 'ghi chu']);
/** Japanese columns whose words keep the row's meaning as it is. */
const BASE_HEADERS = new Set([
  'tieng nhat',
  'cua minh',
  'the tu dien',
  'katakana',
  'hau to',
]);

function roleOf(header: string): Role {
  const key = meaningKey(header.replace(/\*\*/g, ''));
  if (MEANING_HEADERS.has(key)) return { kind: 'meaning' };
  if (SKIP_HEADERS.has(key)) return { kind: 'skip' };
  if (BASE_HEADERS.has(key))
    return { kind: 'japanese', label: '', antonym: false };
  if (key === 'trai nghia')
    return { kind: 'japanese', label: '', antonym: true };
  // `Tôn kính ngữ (尊敬語（そんけいご）) – Đọc` → `tôn kính ngữ`
  const label = header
    .split(/\s[(（–-]/u)[0]
    .replace(/\*\*/g, '')
    .trim();
  return {
    kind: 'japanese',
    label: label.charAt(0).toLowerCase() + label.slice(1),
    antonym: false,
  };
}

/** A table without a header we know: meaning, then Japanese (the old layout). */
const DEFAULT_ROLES: Role[] = [
  { kind: 'meaning' },
  { kind: 'japanese', label: '', antonym: false },
];

const SEPARATOR = /^\|\s*:?-/;

function cellsOf(line: string): string[] {
  return line
    .split('|')
    .slice(1, -1)
    .map((c) => c.trim());
}

/** The words of one file, and the Japanese cells that give no kana (to fix in the file). */
export function parseVocabFile(
  name: string,
  text: string,
): { rows: VocabRow[]; skipped: SkippedRow[] } {
  const level = levelOfFile(name);
  const lines = text.split(/\r?\n/);
  const rows: VocabRow[] = [];
  const skipped: SkippedRow[] = [];
  let topic = '';
  let roles: Role[] = DEFAULT_ROLES;

  lines.forEach((raw, i) => {
    const line = raw.trim();
    if (line.startsWith('## ')) {
      topic = line
        .slice(3)
        .replace(/^\d+\.\s*/, '')
        .trim();
      return;
    }
    if (!line.startsWith('|')) {
      if (!line) roles = DEFAULT_ROLES;
      return;
    }
    if (SEPARATOR.test(line)) return;
    // The row just above a separator is the table's header.
    if (SEPARATOR.test(lines[i + 1]?.trim() ?? '')) {
      roles = cellsOf(line).map(roleOf);
      if (!roles.some((r) => r.kind === 'meaning')) roles = DEFAULT_ROLES;
      return;
    }
    rows.push(...rowWords(cellsOf(line), roles, level, topic, i + 1, skipped));
  });
  return { rows, skipped };
}

/** The words of one table row: one or more per Japanese cell. */
function rowWords(
  cells: string[],
  roles: Role[],
  level: string,
  topic: string,
  line: number,
  skipped: SkippedRow[],
): VocabRow[] {
  const cleaned = cells.map(cleanCell);
  const known = learnReadings(
    cleaned.filter((_, c) => roles[c]?.kind === 'japanese').map((c) => c.text),
  );
  const out: VocabRow[] = [];
  const seen = new Set<string>();

  roles.forEach((role, c) => {
    if (role.kind !== 'japanese' || !cleaned[c]?.text) return;
    const base = meaningFor(cells, roles, c);
    if (!base) return;
    const note = cleaned[c].note;
    const meaning = role.antonym
      ? note || `trái nghĩa của "${base}"`
      : role.label
        ? `${base} (${role.label})`
        : base;

    const kanas = alternatives(cleaned[c].text)
      .map((a) => kanaOfCell(a, known))
      .filter((k) => k.length <= 100 && isKanaText(k));
    if (!kanas.length) {
      skipped.push({ line, text: `| ${cells.join(' | ')} |` });
      return;
    }
    for (const kana of kanas) {
      const key = `${kana}|${meaning}`;
      if (seen.has(key) || meaning.length > 200) continue;
      seen.add(key);
      out.push({ level, topic: topic.slice(0, 100), meaning, kana });
    }
  });
  return out;
}

/** The meaning of a Japanese column: the nearest meaning column on its left, else on its right. */
function meaningFor(cells: string[], roles: Role[], column: number): string {
  for (let c = column - 1; c >= 0; c--)
    if (roles[c]?.kind === 'meaning') return clean(cells[c]);
  for (let c = column + 1; c < roles.length; c++)
    if (roles[c]?.kind === 'meaning') return clean(cells[c]);
  return '';
}

function clean(text: string | undefined): string {
  return (text ?? '').replace(/\*\*/g, '').trim();
}
