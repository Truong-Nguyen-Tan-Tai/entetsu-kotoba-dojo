import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { loadEnv } from '../config/env.js';
import { databaseOptions } from '../database/database.options.js';
import { MinnaLesson } from '../minna/minna-lesson.entity.js';
import { MinnaWord } from '../minna/minna-word.entity.js';

interface SeedLesson {
  no: number;
  title: string;
  groups: string[];
  words: {
    id: number;
    markup: string;
    romaji: string;
    meaning: string;
    group: number;
  }[];
}

/**
 * Imports seed/minna.json into the database: `npm run seed` (after `npm run build`).
 * It only inserts rows that are missing, so it is safe to run again and never
 * overwrites content that was edited in the database since.
 */
async function seed() {
  loadEnv();
  const dataSource = await new DataSource(databaseOptions()).initialize();
  try {
    await dataSource.runMigrations();
    const lessons = JSON.parse(
      readFileSync(join(import.meta.dirname, '../../seed/minna.json'), 'utf8'),
    ) as SeedLesson[];

    const counts = await dataSource.transaction(async (manager) => {
      const insertedLessons = await manager
        .createQueryBuilder()
        .insert()
        .into(MinnaLesson)
        .values(lessons.map(({ no, title, groups }) => ({ no, title, groups })))
        .orIgnore()
        .execute();
      const insertedWords = await manager
        .createQueryBuilder()
        .insert()
        .into(MinnaWord)
        .values(
          lessons.flatMap((lesson) =>
            lesson.words.map((word, position) => ({
              id: word.id,
              lessonNo: lesson.no,
              position,
              markup: word.markup,
              romaji: word.romaji,
              meaning: word.meaning,
              groupIndex: word.group,
            })),
          ),
        )
        .orIgnore()
        .execute();
      return {
        lessons: affected(insertedLessons.raw),
        words: affected(insertedWords.raw),
      };
    });
    console.log(
      `Seeded ${counts.lessons} new lessons and ${counts.words} new words.`,
    );
  } finally {
    await dataSource.destroy();
  }
}

/** mysql2 reports the number of inserted rows as `affectedRows`. */
function affected(raw: unknown): number {
  return (raw as { affectedRows?: number }).affectedRows ?? 0;
}

await seed();
