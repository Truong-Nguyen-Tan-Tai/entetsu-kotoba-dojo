import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ApiException } from '../common/api-exception.js';
import { ContentService } from './content.service.js';
import { Course } from './course.entity.js';
import { Lesson } from './lesson.entity.js';

const course = {
  id: 1,
  code: 'ja-vi',
  name: 'Tiếng Nhật',
  targetLang: 'ja',
  uiLang: 'vi',
  isActive: true,
} as Course;

const lesson = {
  id: 10,
  courseId: 1,
  no: 1,
  title: 'Giới thiệu bản thân',
  kind: 'lesson',
  status: 'published',
  groups: [
    {
      id: 100,
      lessonId: 10,
      position: 0,
      name: 'Xưng hô',
      words: [
        {
          id: 0,
          lessonId: 10,
          groupId: 100,
          position: 0,
          markup: '{私|わたし}',
          romaji: 'watashi',
          meaning: 'tôi',
          audioUrl: null,
          note: null,
          irregular: false,
          isActive: true,
        },
        {
          id: 1,
          lessonId: 10,
          groupId: 100,
          position: 1,
          markup: 'あなた',
          romaji: 'anata',
          meaning: 'bạn',
          audioUrl: null,
          note: null,
          irregular: false,
          isActive: false,
        },
      ],
    },
  ],
} as unknown as Lesson;

describe('ContentService', () => {
  const courses = { find: vi.fn(), findOneBy: vi.fn() };
  /** Patterns are read through the repository's manager. */
  const manager = { find: vi.fn() };
  const lessons = { find: vi.fn(), manager };
  let service: ContentService;

  beforeEach(async () => {
    vi.resetAllMocks();
    const app = await Test.createTestingModule({
      providers: [
        ContentService,
        { provide: getRepositoryToken(Course), useValue: courses },
        { provide: getRepositoryToken(Lesson), useValue: lessons },
      ],
    }).compile();
    service = app.get(ContentService);
  });

  it('lists active courses without internal ids', async () => {
    courses.find.mockResolvedValue([course]);
    await expect(service.findCourses()).resolves.toEqual([
      { code: 'ja-vi', name: 'Tiếng Nhật', targetLang: 'ja', uiLang: 'vi' },
    ]);
    expect(courses.find).toHaveBeenCalledWith(
      expect.objectContaining({ where: { isActive: true } }),
    );
  });

  it('returns published lessons → groups → active words in the API shape and order', async () => {
    courses.findOneBy.mockResolvedValue(course);
    lessons.find.mockResolvedValue([lesson]);
    manager.find.mockResolvedValue([
      {
        id: 5,
        lessonId: 10,
        position: 0,
        structure: 'N1 は N2 です',
        meaning: 'N1 là N2',
        note: null,
        isActive: true,
        examples: [
          {
            jp: 'わたしは がくせいです',
            romaji: 'watashi ha gakusei desu',
            vi: 'Tôi là sinh viên.',
          },
        ],
      },
    ]);
    await expect(service.findLessons('ja-vi')).resolves.toEqual([
      {
        id: 10,
        no: 1,
        title: 'Giới thiệu bản thân',
        kind: 'lesson',
        groups: [
          {
            id: 100,
            position: 0,
            name: 'Xưng hô',
            words: [
              {
                id: 0,
                position: 0,
                markup: '{私|わたし}',
                romaji: 'watashi',
                meaning: 'tôi',
                audioUrl: null,
                note: null,
                irregular: false,
              },
            ],
          },
        ],
        patterns: [
          {
            id: 5,
            position: 0,
            structure: 'N1 は N2 です',
            meaning: 'N1 là N2',
            note: null,
            examples: [
              {
                jp: 'わたしは がくせいです',
                romaji: 'watashi ha gakusei desu',
                vi: 'Tôi là sinh viên.',
              },
            ],
          },
        ],
      },
    ]);
    expect(lessons.find).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { courseId: 1, status: 'published' },
        order: {
          no: 'ASC',
          groups: { position: 'ASC', words: { position: 'ASC' } },
        },
      }),
    );
  });

  it('throws NOT_FOUND for an unknown course', async () => {
    courses.findOneBy.mockResolvedValue(null);
    const error = await service.findLessons('xx-yy').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiException);
    expect((error as ApiException).getStatus()).toBe(404);
    expect((error as ApiException).code).toBe('NOT_FOUND');
  });
});
