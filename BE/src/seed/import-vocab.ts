import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { loadEnv } from '../config/env.js';
import { romajiOf } from '../content/kana.js';
import { databaseOptions } from '../database/database.options.js';
import {
  meaningKey,
  mergeSameKana,
  parseVocabFile,
  type VocabRow,
} from '../ref-words/vocab-file.js';

/**
 * Loads the owner's word lists into `ref_words` (docs/spec/07-content-editor.md, 7a+):
 * `npm run vocab:import -- <folder>` (after `npm run build`), with every `.md` file of the
 * folder (the repo's `dictionary/`, which git ignores). Replaces everything, so run it again
 * after editing a file. Prints the rows that give no kana, to fix in the file.
 */
const CHUNK = 500;

async function importVocab() {
  const folder = process.argv[2];
  if (!folder) {
    console.error('Usage: npm run vocab:import -- <folder with .md files>');
    process.exitCode = 1;
    return;
  }

  const files = readdirSync(folder)
    .filter((f) => f.toLowerCase().endsWith('.md'))
    .sort();
  if (!files.length) {
    console.error(`No .md file in ${folder}.`);
    process.exitCode = 1;
    return;
  }

  const all: VocabRow[] = [];
  for (const file of files) {
    const parsed = parseVocabFile(
      file,
      readFileSync(join(folder, file), 'utf8'),
    );
    all.push(...parsed.rows);
    console.log(
      `${file}: ${parsed.rows.length} words${parsed.rows[0]?.level ? ` (${parsed.rows[0].level})` : ', no level in the file name'}.`,
    );
    for (const s of parsed.skipped)
      console.log(`  skipped line ${s.line}: ${s.text}`);
  }

  // One row per kana: the easiest level, the meanings that differ joined with " / ".
  const { rows, merged } = mergeSameKana(all);
  for (const m of merged) {
    const kept = rows.find((r) => r.kana === m.kana);
    console.log(
      `Same kana merged: ${m.kana}  ${m.rows.map((r) => `${r.level} "${r.meaning}"`).join(', ')}  → ${kept?.level} "${kept?.meaning}"`,
    );
  }

  loadEnv();
  const dataSource = await new DataSource(databaseOptions()).initialize();
  try {
    await dataSource.transaction(async (manager) => {
      await manager.query('DELETE FROM `ref_words`');
      for (let i = 0; i < rows.length; i += CHUNK) {
        await manager.query(
          'INSERT INTO `ref_words` (`level`, `topic`, `meaning`, `meaning_key`, `kana`, `romaji`) VALUES ?',
          [
            rows
              .slice(i, i + CHUNK)
              .map((r) => [
                r.level,
                r.topic,
                r.meaning,
                meaningKey(r.meaning),
                r.kana,
                romajiOf(r.kana).slice(0, 100),
              ]),
          ],
        );
      }
    });
    console.log(
      `Imported ${rows.length} words from ${files.length} file(s) (${all.length} rows, ${merged.length} kana merged).`,
    );
  } finally {
    await dataSource.destroy();
  }
}

await importVocab();
