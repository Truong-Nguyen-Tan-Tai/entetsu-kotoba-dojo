import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { loadEnv } from '../config/env.js';
import { databaseOptions } from '../database/database.options.js';
import {
  type DrillSet,
  type Problem,
  parseFormFile,
  parseLessonFile,
} from '../drills/drill-file.js';

/**
 * Loads the drills (docs/spec/07-content-editor.md, "7c-2, 7c-3"):
 * `npm run drill:import -- <folder>` (after `npm run build`), with the repo's `dictionary/`.
 * Reads `verbs/Mau-cau-theo-the.md` and every `.md` of `sentences/`, then replaces the
 * `drill_*` tables in one transaction. Prints the rows skipped and the warnings, to fix in the file.
 */
const FORM_FILE = join('verbs', 'Mau-cau-theo-the.md');
const SENTENCE_DIR = 'sentences';

function report(file: string, label: string, problems: Problem[]) {
  for (const p of problems)
    console.log(`  ${label} ${file}:${p.line}: ${p.reason}\n      ${p.text}`);
}

async function importDrills() {
  const folder = process.argv[2];
  if (!folder) {
    console.error('Usage: npm run drill:import -- <dictionary folder>');
    process.exitCode = 1;
    return;
  }
  const formPath = join(folder, FORM_FILE);
  if (!existsSync(formPath)) {
    console.error(`Missing ${formPath}.`);
    process.exitCode = 1;
    return;
  }

  const form = parseFormFile(readFileSync(formPath, 'utf8'));
  const formSentences = form.sets.reduce((n, s) => n + s.sentences.length, 0);
  console.log(
    `${FORM_FILE}: ${form.verbs.length} verbs, ${form.sets.length} patterns, ${formSentences} sentences.`,
  );
  report(FORM_FILE, 'skipped', form.skipped);
  report(FORM_FILE, 'warning', form.warnings);

  const lessons: DrillSet[] = [];
  const sentenceDir = join(folder, SENTENCE_DIR);
  const files = existsSync(sentenceDir)
    ? readdirSync(sentenceDir)
        .filter((f) => f.toLowerCase().endsWith('.md'))
        .sort()
    : [];
  for (const file of files) {
    const name = join(SENTENCE_DIR, file);
    const parsed = parseLessonFile(
      readFileSync(join(sentenceDir, file), 'utf8'),
    );
    const n = parsed.sets.reduce((sum, s) => sum + s.sentences.length, 0);
    console.log(`${name}: ${parsed.sets.length} lessons, ${n} sentences.`);
    report(name, 'skipped', parsed.skipped);
    for (const set of parsed.sets) {
      // The same lesson in two files: the sentences join, the first Mẫu line stays.
      const same = lessons.find((l) => l.lessonNo === set.lessonNo);
      if (same) same.sentences.push(...set.sentences);
      else lessons.push(set);
    }
  }

  loadEnv();
  const dataSource = await new DataSource(databaseOptions()).initialize();
  try {
    await dataSource.transaction(async (manager) => {
      await manager.query('DELETE FROM `drill_sentences`');
      await manager.query('DELETE FROM `drill_sets`');
      await manager.query('DELETE FROM `drill_verbs`');
      if (form.verbs.length)
        await manager.query(
          'INSERT INTO `drill_verbs` (`masu`, `kana`, `meaning`, `verb_group`, `dict`, `te`, `ta`, `nai`) VALUES ?',
          [
            form.verbs.map((v) => [
              v.masu,
              v.kana,
              v.meaning,
              v.group,
              v.forms.dict,
              v.forms.te,
              v.forms.ta,
              v.forms.nai,
            ]),
          ],
        );
      const sets = [
        ...form.sets,
        ...lessons.sort((a, b) => a.lessonNo! - b.lessonNo!),
      ];
      for (const [position, set] of sets.entries()) {
        const result: { insertId: number } = await manager.query(
          'INSERT INTO `drill_sets` (`kind`, `form`, `lesson_no`, `position`, `structure`, `meaning`) VALUES (?, ?, ?, ?, ?, ?)',
          [
            set.kind,
            set.form ?? null,
            set.lessonNo ?? null,
            position,
            set.structure,
            set.meaning,
          ],
        );
        if (!set.sentences.length) continue;
        await manager.query(
          'INSERT INTO `drill_sentences` (`set_id`, `position`, `jp`, `kana`, `vi`, `alts`) VALUES ?',
          [
            set.sentences.map((s, i) => [
              result.insertId,
              i,
              s.jp,
              s.kana,
              s.vi,
              JSON.stringify(s.alts),
            ]),
          ],
        );
      }
    });
    const total = lessons.reduce((n, s) => n + s.sentences.length, 0);
    console.log(
      `Imported ${form.verbs.length} verbs, ${form.sets.length} patterns (${formSentences} sentences), ${lessons.length} lessons (${total} sentences).`,
    );
  } finally {
    await dataSource.destroy();
  }
}

await importDrills();
