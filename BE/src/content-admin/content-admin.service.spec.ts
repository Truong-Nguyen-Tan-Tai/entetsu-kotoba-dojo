import { Test } from '@nestjs/testing';
import { getDataSourceToken } from '@nestjs/typeorm';
import { ApiException } from '../common/api-exception.js';
import { Course } from '../content/course.entity.js';
import { LessonGroup } from '../content/lesson-group.entity.js';
import { Lesson } from '../content/lesson.entity.js';
import { Word } from '../content/word.entity.js';
import { ContentAdminService } from './content-admin.service.js';

const word = (id: number, markup: string, extra: Partial<Word> = {}) =>
  ({
    id,
    lessonId: 4,
    groupId: 40,
    position: id,
    markup,
    romaji: null,
    meaning: 'x',
    audioUrl: null,
    note: null,
    irregular: false,
    isActive: true,
    ...extra,
  }) as Word;

/** A transaction manager with just what the service calls; `max` answers the MAX() queries. */
function fakeManager() {
  const max: Record<string, number | null> = {
    lessons: 3,
    groups: null,
    wordId: 131,
    position: 1,
  };
  const words: Word[] = [
    word(130, 'かいしゃ'),
    word(131, '{会社|かいしゃ}いん'),
  ];
  const manager = {
    max,
    words,
    query: vi.fn((sql: string) => {
      const key = sql.includes('FROM `lessons`')
        ? 'lessons'
        : sql.includes('lesson_groups')
          ? 'groups'
          : sql.includes('MAX(`id`)')
            ? 'wordId'
            : 'position';
      return Promise.resolve([{ max: max[key] }]);
    }),
    findOneBy: vi.fn((entity: unknown, where: Record<string, unknown>) => {
      if (entity === Course)
        return Promise.resolve(
          where.code === 'ja-vi' ? ({ id: 1, code: 'ja-vi' } as Course) : null,
        );
      if (entity === LessonGroup)
        return Promise.resolve(
          where.id === 40 && where.lessonId === 4
            ? ({ id: 40, lessonId: 4 } as LessonGroup)
            : null,
        );
      if (entity === Word)
        return Promise.resolve(words.find((w) => w.id === where.id) ?? null);
      if (entity === Lesson) return Promise.resolve({ id: where.id } as Lesson);
      return Promise.resolve(null);
    }),
    find: vi.fn(() => Promise.resolve(words)),
    create: vi.fn((_entity: unknown, values: object) => ({ ...values })),
    save: vi.fn((row: { id?: number }) => {
      row.id ??= 9;
      return Promise.resolve(row);
    }),
    insert: vi.fn(() => Promise.resolve()),
    update: vi.fn(() => Promise.resolve()),
    delete: vi.fn(() => Promise.resolve()),
    findOne: vi.fn(() =>
      Promise.resolve({
        id: 5,
        lessonId: 4,
        position: 0,
        structure: 'N1 は N2 です',
        meaning: 'N1 là N2',
        note: null,
        isActive: true,
        examples: [],
      }),
    ),
  };
  return manager;
}

describe('ContentAdminService', () => {
  let manager: ReturnType<typeof fakeManager>;
  let service: ContentAdminService;

  beforeEach(async () => {
    manager = fakeManager();
    const dataSource = {
      manager,
      transaction: (work: (m: typeof manager) => unknown) => work(manager),
    };
    const app = await Test.createTestingModule({
      providers: [
        ContentAdminService,
        { provide: getDataSourceToken(), useValue: dataSource },
      ],
    }).compile();
    service = app.get(ContentAdminService);
  });

  const code = (p: Promise<unknown>) =>
    p.then(
      () => 'ok',
      (e: unknown) => (e instanceof ApiException ? e.code : String(e)),
    );

  describe('createLesson', () => {
    it('numbers a new lesson after the last one and keeps it a draft', async () => {
      const lesson = await service.createLesson({
        courseCode: 'ja-vi',
        kind: 'lesson',
        title: 'Thời gian',
      });
      expect(lesson).toMatchObject({ no: 4, status: 'draft', kind: 'lesson' });
      expect(manager.query.mock.calls[0]![1]).toEqual([1, 1, 99]);
    });

    it('numbers the first topic 100', async () => {
      manager.max.lessons = null;
      const topic = await service.createLesson({
        courseCode: 'ja-vi',
        kind: 'topic',
        title: 'Số đếm',
      });
      expect(topic.no).toBe(100);
    });
  });

  describe('createWord', () => {
    it('gives the next id and position, and makes the romaji', async () => {
      const created = await service.createWord(
        { lessonId: 4, groupId: 40, kana: 'コーヒー', meaning: 'cà phê' },
        7,
      );
      expect(created).toMatchObject({
        id: 132,
        position: 2,
        markup: 'コーヒー',
        romaji: 'koohii',
        isActive: true,
        irregular: false,
        note: null,
      });
      expect(manager.insert).toHaveBeenCalledWith(
        Word,
        expect.objectContaining({ id: 132, updatedBy: 7 }),
      );
    });

    it('refuses the same kana twice in a lesson, also against a kanji word', async () => {
      expect(
        await code(
          service.createWord(
            { lessonId: 4, groupId: 40, kana: 'かいしゃ', meaning: 'x' },
            7,
          ),
        ),
      ).toBe('WORD_DUPLICATE');
      expect(
        await code(
          service.createWord(
            { lessonId: 4, groupId: 40, kana: 'かいしゃいん', meaning: 'x' },
            7,
          ),
        ),
      ).toBe('WORD_DUPLICATE');
      expect(manager.insert).not.toHaveBeenCalled();
    });

    it('lets a deleted word be added again', async () => {
      manager.words[0].isActive = false;
      await expect(
        service.createWord(
          { lessonId: 4, groupId: 40, kana: 'かいしゃ', meaning: 'x' },
          7,
        ),
      ).resolves.toMatchObject({ markup: 'かいしゃ' });
    });

    it('answers NOT_FOUND for a group of another lesson', async () => {
      expect(
        await code(
          service.createWord(
            { lessonId: 5, groupId: 40, kana: 'いぬ', meaning: 'chó' },
            7,
          ),
        ),
      ).toBe('NOT_FOUND');
    });
  });

  describe('updateWord', () => {
    it('changes the kana and its romaji, and hides the word', async () => {
      const updated = await service.updateWord(
        130,
        { kana: 'がいしゃ', isActive: false },
        7,
      );
      expect(updated).toMatchObject({
        markup: 'がいしゃ',
        romaji: 'gaisha',
        isActive: false,
      });
      expect(manager.update).toHaveBeenCalledWith(
        Word,
        { id: 130 },
        expect.objectContaining({ isActive: false, updatedBy: 7 }),
      );
    });

    it('keeps the writing of a kanji word: only the rest may change', async () => {
      expect(await code(service.updateWord(131, { kana: 'しゃいん' }, 7))).toBe(
        'WORD_HAS_KANJI',
      );
      // The same reading is no change, so the meaning can still be edited.
      await expect(
        service.updateWord(
          131,
          { kana: 'かいしゃいん', meaning: 'nhân viên' },
          7,
        ),
      ).resolves.toMatchObject({
        markup: '{会社|かいしゃ}いん',
        meaning: 'nhân viên',
      });
    });
  });

  describe('patterns', () => {
    it('adds a pattern after the last one, with romaji made for each example', async () => {
      const saved = await service.createPattern(
        {
          lessonId: 4,
          structure: 'N1 は N2 です',
          meaning: 'N1 là N2',
          note: null,
          examples: [{ jp: 'わたしは がくせいです', vi: 'Tôi là sinh viên.' }],
        },
        7,
      );
      expect(saved).toMatchObject({
        position: 2,
        structure: 'N1 は N2 です',
        isActive: true,
        examples: [
          {
            jp: 'わたしは がくせいです',
            romaji: 'watashiha gakuseidesu',
            vi: 'Tôi là sinh viên.',
          },
        ],
      });
    });

    it('replaces the examples only when they are sent', async () => {
      await service.updatePattern(5, { meaning: 'là' }, 7);
      expect(manager.delete).not.toHaveBeenCalled();
      const saved = await service.updatePattern(
        5,
        { examples: [{ jp: 'これは ほんです', vi: 'Đây là sách.' }] },
        7,
      );
      expect(manager.delete).toHaveBeenCalledTimes(1);
      expect(saved.examples.map((e) => e.jp)).toEqual(['これは ほんです']);
    });
  });
});
