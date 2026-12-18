import { writeFileSync } from 'node:fs';
import { DataSource } from 'typeorm';
import { loadEnv } from '../config/env.js';
import { Course } from '../content/course.entity.js';
import { Lesson } from '../content/lesson.entity.js';
import { databaseOptions } from '../database/database.options.js';

/**
 * Backs up the learning content (docs/spec/07-content-editor.md, E6):
 * `npm run content:export -- <file.json>` (after `npm run build`). Content entered in the
 * app lives only in the database, so keep the file outside the repository, as with the
 * employee list. Everything is exported, drafts and hidden words included.
 */
async function exportContent() {
  const path = process.argv[2];
  if (!path) {
    console.error('Usage: npm run content:export -- <file.json>');
    process.exitCode = 1;
    return;
  }

  loadEnv();
  const dataSource = await new DataSource(databaseOptions()).initialize();
  try {
    const courses = await dataSource.manager.find(Course, {
      order: { id: 'ASC' },
    });
    const out = [];
    let words = 0;
    for (const course of courses) {
      const lessons = await dataSource.manager.find(Lesson, {
        where: { courseId: course.id },
        relations: { groups: { words: true } },
        order: {
          no: 'ASC',
          groups: { position: 'ASC', words: { position: 'ASC' } },
        },
      });
      out.push({
        code: course.code,
        name: course.name,
        lessons: lessons.map((l) => ({
          no: l.no,
          kind: l.kind,
          status: l.status,
          title: l.title,
          groups: l.groups.map((g) => {
            words += g.words.length;
            return {
              name: g.name,
              words: g.words.map((w) => ({
                id: w.id,
                markup: w.markup,
                romaji: w.romaji,
                meaning: w.meaning,
                note: w.note,
                irregular: w.irregular,
                isActive: w.isActive,
              })),
            };
          }),
        })),
      });
    }
    writeFileSync(
      path,
      JSON.stringify(
        { exportedAt: new Date().toISOString(), courses: out },
        null,
        2,
      ),
    );
    console.log(
      `Exported ${courses.length} course(s) and ${words} words to ${path}.`,
    );
  } finally {
    await dataSource.destroy();
  }
}

await exportContent();
