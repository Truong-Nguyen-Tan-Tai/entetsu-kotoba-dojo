import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import type { DataSource, EntityManager } from 'typeorm';
import { ApiException } from '../common/api-exception.js';
import { Course } from '../content/course.entity.js';
import { hasKanji, kanaOfMarkup, romajiOf } from '../content/kana.js';
import { LessonGroup } from '../content/lesson-group.entity.js';
import { Lesson } from '../content/lesson.entity.js';
import { PatternExample } from '../content/pattern-example.entity.js';
import { Pattern } from '../content/pattern.entity.js';
import { patternsOf, toPatternDto } from '../content/patterns.js';
import { Word } from '../content/word.entity.js';
import type {
  AdminGroupDto,
  AdminLessonDto,
  AdminPatternDto,
  AdminWordDto,
} from './content-admin.dto.js';
import type {
  CreateLesson,
  CreatePattern,
  CreateWord,
  PatternExampleBody,
  UpdateLesson,
  UpdatePattern,
  UpdateWord,
} from './content-admin.schemas.js';

/** Textbook lessons are numbered 1–99; topics such as "Số đếm" from 100 (spec 07, "Dữ liệu"). */
const LESSON_NOS = { lesson: [1, 99], topic: [100, 9999] } as const;

/**
 * The content editor (docs/spec/07-content-editor.md, phase 7a): lessons, groups and words.
 * Only admins reach it (AdminGuard). Word ids are handed out here, MAX(id) + 1 under a lock,
 * and never reused; words are hidden, never deleted (C5).
 */
@Injectable()
export class ContentAdminService {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  /** Every lesson of the course, drafts and hidden words included. */
  async findLessons(courseCode: string): Promise<AdminLessonDto[]> {
    const course = await this.course(this.dataSource.manager, courseCode);
    const lessons = await this.dataSource.manager.find(Lesson, {
      where: { courseId: course.id },
      relations: { groups: { words: true } },
      order: {
        no: 'ASC',
        groups: { position: 'ASC', words: { position: 'ASC' } },
      },
    });
    const patterns = await patternsOf(
      this.dataSource.manager,
      lessons.map((l) => l.id),
      false,
    );
    return lessons.map((l) => toLessonDto(l, patterns.get(l.id)));
  }

  /** A new draft lesson (or topic), numbered after the last one. */
  createLesson(body: CreateLesson): Promise<AdminLessonDto> {
    return this.dataSource.transaction(async (manager) => {
      const course = await this.course(manager, body.courseCode);
      const [from, to] = LESSON_NOS[body.kind];
      const last = await maxOf(
        manager,
        'SELECT MAX(`no`) AS max FROM `lessons` WHERE `course_id` = ? AND `no` BETWEEN ? AND ? FOR UPDATE',
        [course.id, from, to],
      );
      const no = last === null ? from : last + 1;
      if (no > to)
        throw new ApiException(
          HttpStatus.CONFLICT,
          'LESSON_LIMIT',
          'Đã hết số bài',
        );
      const lesson = manager.create(Lesson, {
        courseId: course.id,
        no,
        title: body.title,
        kind: body.kind,
        status: 'draft',
      });
      await manager.save(lesson);
      lesson.groups = [];
      return toLessonDto(lesson, []);
    });
  }

  /** Renames a lesson, or publishes it (`status: 'published'`). */
  async updateLesson(id: number, body: UpdateLesson): Promise<AdminLessonDto> {
    const manager = this.dataSource.manager;
    const lesson = await manager.findOneBy(Lesson, { id });
    if (!lesson) throw notFound('Lesson');
    if (body.title !== undefined) lesson.title = body.title;
    if (body.status !== undefined) lesson.status = body.status;
    await manager.save(lesson);
    const full = await manager.findOneOrFail(Lesson, {
      where: { id },
      relations: { groups: { words: true } },
      order: { groups: { position: 'ASC', words: { position: 'ASC' } } },
    });
    const patterns = await patternsOf(manager, [id], false);
    return toLessonDto(full, patterns.get(id));
  }

  /** A new group at the end of the lesson. */
  createGroup(lessonId: number, name: string): Promise<AdminGroupDto> {
    return this.dataSource.transaction(async (manager) => {
      const lesson = await manager.findOneBy(Lesson, { id: lessonId });
      if (!lesson) throw notFound('Lesson');
      const last = await maxOf(
        manager,
        'SELECT MAX(`position`) AS max FROM `lesson_groups` WHERE `lesson_id` = ? FOR UPDATE',
        [lessonId],
      );
      const group = manager.create(LessonGroup, {
        lessonId,
        position: last === null ? 0 : last + 1,
        name,
      });
      await manager.save(group);
      return { id: group.id, position: group.position, name, words: [] };
    });
  }

  async updateGroup(id: number, name: string): Promise<AdminGroupDto> {
    const manager = this.dataSource.manager;
    const group = await manager.findOne(LessonGroup, {
      where: { id },
      relations: { words: true },
      order: { words: { position: 'ASC' } },
    });
    if (!group) throw notFound('Group');
    await manager.update(LessonGroup, { id }, { name });
    return {
      id: group.id,
      position: group.position,
      name,
      words: group.words.map(toWordDto),
    };
  }

  /** Adds a kana word at the end of the lesson: a new id, its romaji made from the kana. */
  createWord(body: CreateWord, userId: number): Promise<AdminWordDto> {
    return this.dataSource.transaction(async (manager) => {
      const group = await manager.findOneBy(LessonGroup, {
        id: body.groupId,
        lessonId: body.lessonId,
      });
      if (!group) throw notFound('Group');
      await this.refuseDuplicate(manager, body.lessonId, body.kana);
      // Locks the highest id until commit, so two saves cannot take the same id.
      const lastId = await maxOf(
        manager,
        'SELECT MAX(`id`) AS max FROM `words` FOR UPDATE',
        [],
      );
      const lastPosition = await maxOf(
        manager,
        'SELECT MAX(`position`) AS max FROM `words` WHERE `lesson_id` = ?',
        [body.lessonId],
      );
      const word = manager.create(Word, {
        id: lastId === null ? 0 : lastId + 1,
        lessonId: body.lessonId,
        groupId: body.groupId,
        position: lastPosition === null ? 0 : lastPosition + 1,
        markup: body.kana,
        romaji: romajiOf(body.kana),
        meaning: body.meaning,
        audioUrl: null,
        note: body.note ?? null,
        irregular: body.irregular ?? false,
        isActive: true,
        updatedAt: new Date(),
        updatedBy: userId,
      });
      await manager.insert(Word, word);
      return toWordDto(word);
    });
  }

  /** Changes a word. A word written with kanji keeps its writing: only the rest changes (C4). */
  updateWord(
    id: number,
    body: UpdateWord,
    userId: number,
  ): Promise<AdminWordDto> {
    return this.dataSource.transaction(async (manager) => {
      const word = await manager.findOneBy(Word, { id });
      if (!word) throw notFound('Word');

      if (body.kana !== undefined && body.kana !== kanaOfMarkup(word.markup)) {
        if (hasKanji(word.markup))
          throw new ApiException(
            HttpStatus.CONFLICT,
            'WORD_HAS_KANJI',
            'Từ có kanji: chỉ sửa được nghĩa và nhóm',
          );
        await this.refuseDuplicate(manager, word.lessonId, body.kana, word.id);
        word.markup = body.kana;
        word.romaji = romajiOf(body.kana);
      }
      if (body.groupId !== undefined && body.groupId !== word.groupId) {
        const group = await manager.findOneBy(LessonGroup, {
          id: body.groupId,
          lessonId: word.lessonId,
        });
        if (!group) throw notFound('Group');
        word.groupId = body.groupId;
      }
      if (body.meaning !== undefined) word.meaning = body.meaning;
      if (body.note !== undefined) word.note = body.note;
      if (body.irregular !== undefined) word.irregular = body.irregular;
      // Bringing a deleted word back must not make the same kana twice in the lesson.
      if (body.isActive === true && !word.isActive)
        await this.refuseDuplicate(
          manager,
          word.lessonId,
          kanaOfMarkup(word.markup),
          word.id,
        );
      if (body.isActive !== undefined) word.isActive = body.isActive;
      word.updatedAt = new Date();
      word.updatedBy = userId;

      await manager.update(
        Word,
        { id },
        {
          markup: word.markup,
          romaji: word.romaji,
          groupId: word.groupId,
          meaning: word.meaning,
          note: word.note,
          irregular: word.irregular,
          isActive: word.isActive,
          updatedAt: word.updatedAt,
          updatedBy: word.updatedBy,
        },
      );
      return toWordDto(word);
    });
  }

  /** A sentence pattern at the end of the lesson, with its examples (spec 07, 7c). */
  createPattern(body: CreatePattern, userId: number): Promise<AdminPatternDto> {
    return this.dataSource.transaction(async (manager) => {
      const lesson = await manager.findOneBy(Lesson, { id: body.lessonId });
      if (!lesson) throw notFound('Lesson');
      const last = await maxOf(
        manager,
        'SELECT MAX(`position`) AS max FROM `patterns` WHERE `lesson_id` = ? FOR UPDATE',
        [body.lessonId],
      );
      const pattern = manager.create(Pattern, {
        lessonId: body.lessonId,
        position: last === null ? 0 : last + 1,
        structure: body.structure,
        meaning: body.meaning,
        note: body.note ?? null,
        isActive: true,
        updatedAt: new Date(),
        updatedBy: userId,
      });
      await manager.save(pattern);
      pattern.examples = await saveExamples(manager, pattern.id, body.examples);
      return toAdminPatternDto(pattern);
    });
  }

  /** Changes a pattern; `examples`, when sent, replace the old ones. */
  updatePattern(
    id: number,
    body: UpdatePattern,
    userId: number,
  ): Promise<AdminPatternDto> {
    return this.dataSource.transaction(async (manager) => {
      const pattern = await manager.findOne(Pattern, {
        where: { id },
        relations: { examples: true },
        order: { examples: { position: 'ASC' } },
      });
      if (!pattern) throw notFound('Pattern');
      if (body.structure !== undefined) pattern.structure = body.structure;
      if (body.meaning !== undefined) pattern.meaning = body.meaning;
      if (body.note !== undefined) pattern.note = body.note;
      if (body.isActive !== undefined) pattern.isActive = body.isActive;
      pattern.updatedAt = new Date();
      pattern.updatedBy = userId;
      await manager.update(
        Pattern,
        { id },
        {
          structure: pattern.structure,
          meaning: pattern.meaning,
          note: pattern.note,
          isActive: pattern.isActive,
          updatedAt: pattern.updatedAt,
          updatedBy: pattern.updatedBy,
        },
      );
      if (body.examples !== undefined) {
        await manager.delete(PatternExample, { patternId: id });
        pattern.examples = await saveExamples(manager, id, body.examples);
      }
      return toAdminPatternDto(pattern);
    });
  }

  private async course(manager: EntityManager, code: string): Promise<Course> {
    const course = await manager.findOneBy(Course, { code, isActive: true });
    if (!course) throw notFound(`Course ${code}`);
    return course;
  }

  /**
   * The same kana twice in one lesson is a mistake; in another lesson it is only a warning (FE).
   * Deleted words (`is_active` off, spec 07) do not count, so a deleted word can be added again.
   */
  private async refuseDuplicate(
    manager: EntityManager,
    lessonId: number,
    kana: string,
    exceptId?: number,
  ): Promise<void> {
    const words = await manager.find(Word, { where: { lessonId } });
    const same = words.find(
      (w) =>
        w.isActive && w.id !== exceptId && kanaOfMarkup(w.markup) === kana,
    );
    if (same)
      throw new ApiException(
        HttpStatus.CONFLICT,
        'WORD_DUPLICATE',
        'Bài này đã có từ này',
        { wordId: same.id },
      );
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

function notFound(what: string): ApiException {
  return new ApiException(
    HttpStatus.NOT_FOUND,
    'NOT_FOUND',
    `${what} not found`,
  );
}

function toWordDto(w: Word): AdminWordDto {
  return {
    id: w.id,
    groupId: w.groupId,
    position: w.position,
    markup: w.markup,
    romaji: w.romaji,
    meaning: w.meaning,
    audioUrl: w.audioUrl,
    note: w.note,
    irregular: w.irregular,
    isActive: w.isActive,
  };
}

/** Saves a pattern's examples in order, their romaji made from the kana. */
async function saveExamples(
  manager: EntityManager,
  patternId: number,
  examples: PatternExampleBody[],
): Promise<PatternExample[]> {
  const rows = examples.map((e, position) =>
    manager.create(PatternExample, {
      patternId,
      position,
      jp: e.jp,
      romaji: romajiOf(e.jp).slice(0, 300),
      vi: e.vi,
    }),
  );
  if (rows.length) await manager.insert(PatternExample, rows);
  return rows;
}

function toAdminPatternDto(p: Pattern): AdminPatternDto {
  return { ...toPatternDto(p), isActive: p.isActive };
}

function toLessonDto(l: Lesson, patterns: Pattern[] = []): AdminLessonDto {
  return {
    id: l.id,
    no: l.no,
    title: l.title,
    kind: l.kind,
    status: l.status,
    groups: l.groups.map((g) => ({
      id: g.id,
      position: g.position,
      name: g.name,
      words: g.words.map(toWordDto),
    })),
    patterns: patterns.map(toAdminPatternDto),
  };
}
