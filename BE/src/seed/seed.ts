import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DataSource, type EntityManager, type InsertResult } from 'typeorm';
import { loadEnv } from '../config/env.js';
import { Course } from '../content/course.entity.js';
import { LessonGroup } from '../content/lesson-group.entity.js';
import { Lesson } from '../content/lesson.entity.js';
import { Word } from '../content/word.entity.js';
import { databaseOptions } from '../database/database.options.js';
import { WelcomeMessage } from '../users/welcome-message.entity.js';

/** Format of seed/minna.json. A word's `group` is an index into its lesson's `groups`. */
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

const JA_VI = {
  code: 'ja-vi',
  name: 'Tiếng Nhật',
  targetLang: 'ja',
  uiLang: 'vi',
};

/**
 * Imports seed/minna.json into the `ja-vi` course, and seed/welcome-messages.json:
 * `npm run seed` (after `npm run build`).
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
      const counts = { lessons: 0, groups: 0, words: 0 };
      await insertMissing(manager, Course, [JA_VI]);
      const course = await manager.findOneByOrFail(Course, {
        code: JA_VI.code,
      });

      for (const seedLesson of lessons) {
        counts.lessons += await insertMissing(manager, Lesson, [
          { courseId: course.id, no: seedLesson.no, title: seedLesson.title },
        ]);
        const lesson = await manager.findOneByOrFail(Lesson, {
          courseId: course.id,
          no: seedLesson.no,
        });

        counts.groups += await insertMissing(
          manager,
          LessonGroup,
          seedLesson.groups.map((name, position) => ({
            lessonId: lesson.id,
            position,
            name,
          })),
        );
        const groups = await manager.findBy(LessonGroup, {
          lessonId: lesson.id,
        });
        const groupId = new Map(groups.map((g) => [g.position, g.id]));

        counts.words += await insertMissing(
          manager,
          Word,
          seedLesson.words.map((word, position) => ({
            id: word.id,
            lessonId: lesson.id,
            groupId: groupId.get(word.group)!,
            position,
            markup: word.markup,
            romaji: word.romaji,
            meaning: word.meaning,
          })),
        );
      }
      return counts;
    });
    console.log(
      `Seeded ${counts.lessons} new lessons, ${counts.groups} new groups and ${counts.words} new words.`,
    );
    const welcomes = await seedWelcomeMessages(dataSource.manager);
    console.log(`Seeded ${welcomes} new welcome messages.`);
  } finally {
    await dataSource.destroy();
  }
}

/** Adds the messages of seed/welcome-messages.json not in the table yet (same level and text). */
async function seedWelcomeMessages(manager: EntityManager): Promise<number> {
  const messages = JSON.parse(
    readFileSync(
      join(import.meta.dirname, '../../seed/welcome-messages.json'),
      'utf8',
    ),
  ) as { level: string; message: string }[];
  const existing = await manager.find(WelcomeMessage);
  const has = new Set(existing.map((m) => `${m.level}\n${m.message}`));
  const missing = messages.filter((m) => !has.has(`${m.level}\n${m.message}`));
  if (missing.length) await manager.insert(WelcomeMessage, missing);
  return missing.length;
}

/** INSERT IGNORE: rows whose unique key already exists are skipped. Returns the number inserted. */
async function insertMissing<T extends object>(
  manager: EntityManager,
  entity: new () => T,
  rows: Partial<T>[],
): Promise<number> {
  if (!rows.length) return 0;
  const result: InsertResult = await manager
    .createQueryBuilder()
    .insert()
    .into(entity)
    .values(rows as never)
    .orIgnore()
    // Skipped rows return no generated id, so do not read ids back into `rows`.
    .updateEntity(false)
    .execute();
  /** mysql2 reports the number of inserted rows as `affectedRows`. */
  return (result.raw as { affectedRows?: number }).affectedRows ?? 0;
}

await seed();
