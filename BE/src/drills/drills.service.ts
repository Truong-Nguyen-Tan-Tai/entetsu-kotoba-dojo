import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import {
  conjugateByRule,
  VERB_FORMS,
  type VerbForms,
  type VerbGroup,
  wrongAnswers,
} from './conjugate.js';
import type { DrillForm } from './drill-file.js';
import type {
  DrillFormDto,
  DrillLessonDto,
  DrillSentenceDto,
  DrillsDto,
  DrillVerbDto,
} from './drills.dto.js';

interface VerbRow extends VerbForms {
  masu: string;
  kana: string;
  meaning: string;
  verb_group: number;
}
interface SetRow {
  id: number;
  kind: 'form' | 'lesson';
  form: DrillForm | null;
  lesson_no: number | null;
  structure: string;
  meaning: string | null;
}
interface SentenceRow {
  set_id: number;
  jp: string;
  kana: string;
  vi: string;
  alts: string[] | string;
}

/**
 * The drills of the "Ngữ pháp" page (docs/spec/07-content-editor.md, "7c-2, 7c-3"). Plain SQL on
 * the `drill_*` tables, which only `npm run drill:import` writes. The wrong answers are made here,
 * by rule, so they follow the rules without being stored.
 */
@Injectable()
export class DrillsService {
  constructor(private readonly dataSource: DataSource) {}

  async findAll(): Promise<DrillsDto> {
    const [verbs, sets, sentences] = await Promise.all([
      this.dataSource.query(
        'SELECT `masu`, `kana`, `meaning`, `verb_group`, `dict`, `te`, `ta`, `nai` FROM `drill_verbs` ORDER BY `id`',
      ) as Promise<VerbRow[]>,
      this.dataSource.query(
        'SELECT `id`, `kind`, `form`, `lesson_no`, `structure`, `meaning` FROM `drill_sets` ORDER BY `position`',
      ) as Promise<SetRow[]>,
      this.dataSource.query(
        'SELECT `set_id`, `jp`, `kana`, `vi`, `alts` FROM `drill_sentences` ORDER BY `set_id`, `position`',
      ) as Promise<SentenceRow[]>,
    ]);
    return assemble(verbs, sets, sentences);
  }
}

/** Builds the response from the rows: exported for the tests. */
export function assemble(
  verbs: VerbRow[],
  sets: SetRow[],
  sentences: SentenceRow[],
): DrillsDto {
  const bySet = new Map<number, DrillSentenceDto[]>();
  for (const s of sentences) {
    const list = bySet.get(s.set_id) ?? [];
    // mysql2 parses JSON columns; a string means a driver that did not.
    const alts =
      typeof s.alts === 'string' ? (JSON.parse(s.alts) as string[]) : s.alts;
    list.push({ jp: s.jp, kana: s.kana, vi: s.vi, alts });
    bySet.set(s.set_id, list);
  }

  const forms: DrillFormDto[] = [];
  const lessons: DrillLessonDto[] = [];
  for (const set of sets) {
    const list = bySet.get(set.id) ?? [];
    if (set.kind === 'lesson' && set.lesson_no !== null) {
      lessons.push({
        no: set.lesson_no,
        grammar: set.structure,
        sentences: list,
      });
    } else if (set.form) {
      let f = forms.find((x) => x.form === set.form);
      if (!f) {
        f = { form: set.form, patterns: [] };
        forms.push(f);
      }
      f.patterns.push({
        structure: set.structure,
        meaning: set.meaning,
        sentences: list,
      });
    }
  }

  return { verbs: verbs.map(verbDto), forms, lessons };
}

function verbDto(v: VerbRow): DrillVerbDto {
  const group = v.verb_group as VerbGroup;
  const forms: VerbForms = { dict: v.dict, te: v.te, ta: v.ta, nai: v.nai };
  // The exceptions are the stored forms that the rules would not give.
  const byRule = conjugateByRule(v.kana, group);
  const exceptions: Partial<VerbForms> = {};
  for (const f of VERB_FORMS)
    if (byRule?.[f] !== forms[f]) exceptions[f] = forms[f];
  const wrong = Object.fromEntries(
    VERB_FORMS.map((f) => [f, wrongAnswers(v.kana, group, f, exceptions)]),
  ) as Record<keyof VerbForms, string[]>;
  return {
    masu: v.masu,
    kana: v.kana,
    meaning: v.meaning,
    group,
    forms,
    exceptions: VERB_FORMS.filter((f) => f in exceptions),
    wrong,
  };
}
