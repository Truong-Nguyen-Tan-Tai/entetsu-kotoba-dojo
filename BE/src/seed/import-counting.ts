import { readFileSync } from 'node:fs';
import { DataSource, type EntityManager } from 'typeorm';
import { loadEnv } from '../config/env.js';
import { Course } from '../content/course.entity.js';
import { parseCountingFile, planCounting } from '../content/counting-file.js';
import { kanaOfMarkup, romajiOf } from '../content/kana.js';
import { LessonGroup } from '../content/lesson-group.entity.js';
import { Lesson } from '../content/lesson.entity.js';
import { Word } from '../content/word.entity.js';
import { databaseOptions } from '../database/database.options.js';

/**
 * Adds the words of a counting file to the "Số đếm" topic (docs/spec/07-content-editor.md):
 * `npm run counting:import -- <file.md> [--dry-run]` (after `npm run build`).
 * Only adds: words the topic already has (same kana or same meaning) stay as they are, so it can
 * run again. A missing topic is created as a draft. `--dry-run` prints the plan and writes nothing.
 */
const COURSE = 'ja-vi';
const TITLE = 'Số đếm';
const FIRST_TOPIC_NO = 100;

async function importCounting() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const path = args.find((a) => !a.startsWith('--'));
  if (!path || args.some((a) => a.startsWith('--') && a !== '--dry-run')) {
    console.error('Usage: npm run counting:import -- <file.md> [--dry-run]');
    process.exitCode = 1;
    return;
  }
  const words = parseCountingFile(readFileSync(path, 'utf8'));
  console.log(`${path}: ${words.length} words.`);

  loadEnv();
  const dataSource = await new DataSource(databaseOptions()).initialize();
  try {
    await dataSource.transaction(async (manager) => {
      const course = await manager.findOneByOrFail(Course, { code: COURSE });
      let topic = await manager.findOneBy(Lesson, {
        courseId: course.id,
        kind: 'topic',
        title: TITLE,
      });
      console.log(
        topic
          ? `Topic "${TITLE}": ${topic.status}.`
          : `Topic "${TITLE}" does not exist: created as a draft.`,
      );
      const existing = topic
        ? await manager.findBy(Word, { lessonId: topic.id })
        : [];
      const { add, skip } = planCounting(
        words,
        existing
          .filter((w) => w.isActive)
          .map((w) => ({ kana: kanaOfMarkup(w.markup), meaning: w.meaning })),
      );
      for (const { word, has } of skip) {
        const same = has.kana === word.kana && has.meaning === word.meaning;
        console.log(
          `  kept: ${has.kana} "${has.meaning}"${same ? '' : `  (file: ${word.kana} "${word.meaning}")`}`,
        );
      }
      const counts = new Map<string, number>();
      for (const w of add) counts.set(w.group, (counts.get(w.group) ?? 0) + 1);
      for (const [name, n] of counts) console.log(`  add ${n}: ${name}`);
      console.log(`${add.length} to add, ${skip.length} already there.`);
      if (dryRun) {
        console.log('Dry run: nothing was written.');
        return;
      }
      if (!add.length) return;

      if (!topic) {
        const last = await maxOf(
          manager,
          'SELECT MAX(`no`) AS max FROM `lessons` WHERE `course_id` = ? AND `no` >= ? FOR UPDATE',
          [course.id, FIRST_TOPIC_NO],
        );
        topic = await manager.save(
          manager.create(Lesson, {
            courseId: course.id,
            no: last === null ? FIRST_TOPIC_NO : last + 1,
            title: TITLE,
            kind: 'topic',
            status: 'draft',
          }),
        );
      }
      const lessonId = topic.id;

      const groups = await manager.findBy(LessonGroup, { lessonId });
      const groupIds = new Map(groups.map((g) => [g.name, g.id]));
      let groupPosition = Math.max(-1, ...groups.map((g) => g.position));
      for (const name of counts.keys()) {
        if (groupIds.has(name)) continue;
        const group = await manager.save(
          manager.create(LessonGroup, {
            lessonId,
            position: ++groupPosition,
            name,
          }),
        );
        groupIds.set(name, group.id);
      }

      // Ids are MAX(id) + 1 under a lock, as in the editor: never reused.
      let id =
        (await maxOf(
          manager,
          'SELECT MAX(`id`) AS max FROM `words` FOR UPDATE',
          [],
        )) ?? -1;
      let position =
        (await maxOf(
          manager,
          'SELECT MAX(`position`) AS max FROM `words` WHERE `lesson_id` = ?',
          [lessonId],
        )) ?? -1;
      const now = new Date();
      await manager.insert(
        Word,
        add.map((w) => ({
          id: ++id,
          lessonId,
          groupId: groupIds.get(w.group),
          position: ++position,
          markup: w.kana,
          romaji: romajiOf(w.kana),
          meaning: w.meaning,
          audioUrl: null,
          note: w.note,
          irregular: w.irregular,
          isActive: true,
          updatedAt: now,
          updatedBy: null,
        })),
      );
      console.log(`Added ${add.length} words.`);
    });
  } finally {
    await dataSource.destroy();
  }
}

async function maxOf(
  manager: EntityManager,
  sql: string,
  params: unknown[],
): Promise<number | null> {
  const rows: { max: number | string | null }[] = await manager.query(
    sql,
    params,
  );
  const max = rows[0]?.max;
  return max === null || max === undefined ? null : Number(max);
}

await importCounting();
