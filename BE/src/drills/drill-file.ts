import { kanaOfMarkup } from '../content/kana.js';
import {
  conjugate,
  masuStem,
  type VerbForms,
  type VerbGroup,
} from './conjugate.js';

/**
 * Reads the drill files of `dictionary/` (docs/spec/07-content-editor.md, "7c-2, 7c-3"):
 * `verbs/Mau-cau-theo-the.md` (verbs, and sentence patterns by verb form) and `sentences/*.md`
 * (sentences by lesson). Rows that break the conventions are skipped and reported.
 */

/** The form a section of the verb file is about: `## Thể て` → `te`. */
export type DrillForm = 'masu' | 'te' | 'nai' | 'ta' | 'dict';
export const DRILL_FORMS: Record<string, DrillForm> = {
  'Thể ます': 'masu',
  'Thể て': 'te',
  'Thể ない': 'nai',
  'Thể た': 'ta',
  'Thể từ điển': 'dict',
};
const EXCEPTION_KEY: Record<string, keyof VerbForms> = {
  て: 'te',
  た: 'ta',
  ない: 'nai',
  'từ điển': 'dict',
};

export interface DrillVerb {
  line: number;
  /** As written in the file: `{食|た}べます`. */
  masu: string;
  kana: string;
  meaning: string;
  group: VerbGroup;
  forms: VerbForms;
}

export interface DrillSentence {
  line: number;
  /** As written, tiles separated by single spaces, kanji as `{漢字|かな}`. */
  jp: string;
  kana: string;
  vi: string;
  /** Other right orders, in kana. */
  alts: string[];
}

export interface DrillSet {
  kind: 'form' | 'lesson';
  form?: DrillForm;
  lessonNo?: number;
  /** The pattern (`〜てください`), or a lesson's `Mẫu:` line. */
  structure: string;
  meaning: string | null;
  sentences: DrillSentence[];
}

export interface Problem {
  line: number;
  text: string;
  reason: string;
}

const TILE = /^[\u3041-\u3096\u309D\u309E\u30A1-\u30FA\u30FC\u30FD\u30FE]+$/u;

/** The cells of a table row; a `|` inside `{漢字|かな}` does not split. */
export function cellsOf(line: string): string[] {
  const body = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  const out: string[] = [];
  let cell = '';
  let depth = 0;
  for (const ch of body) {
    if (ch === '{') depth++;
    if (ch === '}') depth = Math.max(0, depth - 1);
    if (ch === '|' && depth === 0) {
      out.push(cell.trim());
      cell = '';
    } else cell += ch;
  }
  out.push(cell.trim());
  return out;
}

const isSeparator = (cells: string[]) =>
  cells.every((c) => /^:?-{3,}:?$/.test(c));

/** Why a markup such as `{書|か}きます` is not kana once read, or null when it is. */
function markupProblem(markup: string): string | null {
  if ((markup.match(/\{/g) ?? []).length !== (markup.match(/\}/g) ?? []).length)
    return 'ngoặc {} lệch';
  if (/[（(]/.test(markup)) return 'furigana kiểu cũ（）, viết {漢字|かな}';
  const kana = kanaOfMarkup(markup);
  if (/[\u4E00-\u9FFF\u3005]/u.test(kana)) return 'chữ Hán chưa có cách đọc';
  if (/[{}|]/.test(kana)) return 'cú pháp {漢字|かな} sai';
  return null;
}

/** Why a sentence breaks the conventions, or null. */
export function sentenceProblem(jp: string): string | null {
  if (jp !== jp.trim() || / {2}/.test(jp)) return 'dấu cách thừa';
  if (jp.includes('\u3000')) return 'dấu cách toàn hình';
  const bad = markupProblem(jp);
  if (bad) return bad;
  for (const tile of kanaOfMarkup(jp).split(' '))
    if (!TILE.test(tile))
      return `thẻ "${tile}" có dấu câu hoặc chữ không phải kana`;
  return null;
}

const sortedTiles = (kana: string) => kana.split(' ').sort().join(' ');

/** The `Câu`, `Dịch`, `Câu đúng khác` cells as a sentence, or why they cannot be one. */
function readSentence(
  line: number,
  jp: string,
  vi: string,
  alt: string,
): DrillSentence | string {
  if (!jp) return 'thiếu Câu';
  if (!vi) return 'thiếu Dịch';
  const bad = sentenceProblem(jp);
  if (bad) return bad;
  const kana = kanaOfMarkup(jp);
  const alts: string[] = [];
  for (const a of alt ? alt.split(' · ').map((x) => x.trim()) : []) {
    const altBad = sentenceProblem(a);
    if (altBad) return `Câu đúng khác: ${altBad}`;
    const k = kanaOfMarkup(a);
    if (sortedTiles(k) !== sortedTiles(kana))
      return `Câu đúng khác không cùng bộ thẻ: ${a}`;
    if (k !== kana && !alts.includes(k)) alts.push(k);
  }
  return { line, jp, kana, vi, alts };
}

interface Table {
  /** Heading (`## …`) the table sits under. */
  section: string;
  /** Line just under the heading, such as `Mẫu: …`. */
  header: string;
  rows: { line: number; cells: string[]; text: string }[];
}

/** Every Markdown table, with the `##` section it is in. */
function tablesOf(text: string): {
  tables: Table[];
  notes: Map<string, string>;
} {
  const tables: Table[] = [];
  const notes = new Map<string, string>();
  let section = '';
  let current: Table | null = null;
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    if (line.startsWith('## ')) {
      section = line.slice(3).trim();
      current = null;
      return;
    }
    if (!line.startsWith('|')) {
      current = null;
      const m = /^Mẫu:\s*(.+)$/.exec(line);
      if (m && section) notes.set(section, m[1].trim());
      return;
    }
    const cells = cellsOf(line);
    if (!current) {
      current = { section, header: cells.join('|'), rows: [] };
      tables.push(current);
      return;
    }
    if (isSeparator(cells)) return;
    current.rows.push({ line: i + 1, cells, text: line });
  });
  return { tables, notes };
}

/** `て: いって · た: いった` → `{ te: 'いって', ta: 'いった' }`, or why it cannot be read. */
function readExceptions(cell: string): Partial<VerbForms> | string {
  const out: Partial<VerbForms> = {};
  for (const part of cell ? cell.split(' · ') : []) {
    const m = /^(て|た|ない|từ điển):\s*(\S+)$/u.exec(part.trim());
    if (!m) return `Ngoại lệ sai dạng: ${part}`;
    const kana = kanaOfMarkup(m[2]);
    if (!TILE.test(kana)) return `Ngoại lệ không phải kana: ${part}`;
    out[EXCEPTION_KEY[m[1]]] = kana;
  }
  return out;
}

const VERB_HEADER = 'Thể ます|Nhóm|Nghĩa|Ngoại lệ';
const PATTERN_HEADER = 'Mẫu|Nghĩa|Câu|Dịch|Câu đúng khác';
const LESSON_HEADER = 'Câu|Dịch|Câu đúng khác';

/** The verb file: its verbs, and its patterns by form with their sentences. */
export function parseFormFile(text: string): {
  verbs: DrillVerb[];
  sets: DrillSet[];
  skipped: Problem[];
  warnings: Problem[];
} {
  const verbs: DrillVerb[] = [];
  const sets: DrillSet[] = [];
  const skipped: Problem[] = [];
  const skip = (r: { line: number; text: string }, reason: string) =>
    skipped.push({ line: r.line, text: r.text, reason });

  const { tables } = tablesOf(text);
  for (const t of tables) {
    if (t.section === 'Động từ') {
      if (t.header !== VERB_HEADER) {
        for (const r of t.rows)
          skip(
            r,
            `tiêu đề bảng phải là | ${VERB_HEADER.replaceAll('|', ' | ')} |`,
          );
        continue;
      }
      for (const r of t.rows) {
        if (r.cells.length !== 4) {
          skip(r, `cần 4 cột, có ${r.cells.length}`);
          continue;
        }
        const [masu, group, meaning, exCell] = r.cells;
        const bad = markupProblem(masu);
        const kana = kanaOfMarkup(masu);
        if (bad) {
          skip(r, bad);
          continue;
        }
        if (!masuStem(kana) || !TILE.test(kana)) {
          skip(r, 'Thể ます phải là kana kết thúc bằng ます');
          continue;
        }
        if (!/^[123]$/.test(group)) {
          skip(r, 'Nhóm phải là 1, 2 hoặc 3');
          continue;
        }
        if (!meaning) {
          skip(r, 'thiếu Nghĩa');
          continue;
        }
        const ex = readExceptions(exCell);
        if (typeof ex === 'string') {
          skip(r, ex);
          continue;
        }
        const g = Number(group) as VerbGroup;
        const forms = conjugate(kana, g, ex);
        if (!forms) {
          skip(r, `không chia được theo quy tắc nhóm ${g}`);
          continue;
        }
        if (verbs.some((v) => v.kana === kana)) {
          skip(r, `động từ ${kana} đã có ở dòng trên`);
          continue;
        }
        verbs.push({ line: r.line, masu, kana, meaning, group: g, forms });
      }
      continue;
    }

    const form = DRILL_FORMS[t.section];
    if (!form) continue;
    if (t.header !== PATTERN_HEADER) {
      for (const r of t.rows)
        skip(
          r,
          `tiêu đề bảng phải là | ${PATTERN_HEADER.replaceAll('|', ' | ')} |`,
        );
      continue;
    }
    let set: DrillSet | null = null;
    for (const r of t.rows) {
      if (r.cells.length !== 5) {
        skip(r, `cần 5 cột, có ${r.cells.length}`);
        continue;
      }
      const [structure, meaning, jp, vi, alt] = r.cells;
      if (!structure) {
        skip(r, 'thiếu Mẫu');
        continue;
      }
      const s = readSentence(r.line, jp, vi, alt);
      if (typeof s === 'string') {
        skip(r, s);
        continue;
      }
      if (!set || set.structure !== structure) {
        set = {
          kind: 'form',
          form,
          structure,
          meaning: meaning || null,
          sentences: [],
        };
        sets.push(set);
      }
      set.sentences.push(s);
    }
  }

  // A sentence about a form should hold one of the verbs above, conjugated.
  const starts = verbs.flatMap((v) => {
    const stem = masuStem(v.kana)!;
    return [
      stem + 'ま',
      stem + 'た',
      v.forms.dict,
      v.forms.te,
      v.forms.ta,
      v.forms.nai.slice(0, -1),
    ];
  });
  const warnings: Problem[] = [];
  for (const set of sets)
    for (const s of set.sentences)
      if (
        !s.kana
          .split(' ')
          .some((tile) => starts.some((p) => tile.startsWith(p)))
      )
        warnings.push({
          line: s.line,
          text: s.kana,
          reason:
            'không thấy động từ nào của bảng Động từ (thiếu trong bảng, hoặc chia sai?)',
        });
  return { verbs, sets, skipped, warnings };
}

/** A sentence file: `## Bài N`, its `Mẫu:` line, and its sentences. */
export function parseLessonFile(text: string): {
  sets: DrillSet[];
  skipped: Problem[];
} {
  const sets: DrillSet[] = [];
  const skipped: Problem[] = [];
  const { tables, notes } = tablesOf(text);
  for (const t of tables) {
    const m = /^Bài (\d+)$/.exec(t.section);
    if (!m) {
      for (const r of t.rows)
        skipped.push({
          line: r.line,
          text: r.text,
          reason: 'không ở dưới tiêu đề ## Bài <số>',
        });
      continue;
    }
    if (t.header !== LESSON_HEADER) {
      for (const r of t.rows)
        skipped.push({
          line: r.line,
          text: r.text,
          reason: `tiêu đề bảng phải là | ${LESSON_HEADER.replaceAll('|', ' | ')} |`,
        });
      continue;
    }
    const lessonNo = Number(m[1]);
    let set = sets.find((s) => s.lessonNo === lessonNo);
    if (!set) {
      set = {
        kind: 'lesson',
        lessonNo,
        structure: notes.get(t.section) ?? '',
        meaning: null,
        sentences: [],
      };
      sets.push(set);
    }
    for (const r of t.rows) {
      if (r.cells.length !== 3) {
        skipped.push({
          line: r.line,
          text: r.text,
          reason: `cần 3 cột, có ${r.cells.length}`,
        });
        continue;
      }
      const s = readSentence(r.line, r.cells[0], r.cells[1], r.cells[2]);
      if (typeof s === 'string')
        skipped.push({ line: r.line, text: r.text, reason: s });
      else set.sentences.push(s);
    }
  }
  return { sets, skipped };
}
