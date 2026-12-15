import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { MinnaLesson } from './minna-lesson.entity.js';
import { MinnaService } from './minna.service.js';

const lesson = {
  no: 1,
  title: 'Giới thiệu bản thân',
  groups: ['Xưng hô'],
  words: [
    {
      id: 0,
      lessonNo: 1,
      position: 0,
      markup: '{私|わたし}',
      romaji: 'watashi',
      meaning: 'tôi',
      groupIndex: 0,
    },
  ],
} as MinnaLesson;

describe('MinnaService', () => {
  const repo = { find: vi.fn(), findOne: vi.fn() };
  let service: MinnaService;

  beforeEach(async () => {
    vi.resetAllMocks();
    const app = await Test.createTestingModule({
      providers: [
        MinnaService,
        { provide: getRepositoryToken(MinnaLesson), useValue: repo },
      ],
    }).compile();
    service = app.get(MinnaService);
  });

  it('returns lessons in the API shape, words ordered by position', async () => {
    repo.find.mockResolvedValue([lesson]);
    await expect(service.findAll()).resolves.toEqual([
      {
        no: 1,
        title: 'Giới thiệu bản thân',
        groups: ['Xưng hô'],
        words: [
          {
            id: 0,
            markup: '{私|わたし}',
            romaji: 'watashi',
            meaning: 'tôi',
            group: 0,
          },
        ],
      },
    ]);
    expect(repo.find).toHaveBeenCalledWith(
      expect.objectContaining({
        order: { no: 'ASC', words: { position: 'ASC' } },
      }),
    );
  });

  it('throws 404 for a missing lesson', async () => {
    repo.findOne.mockResolvedValue(null);
    await expect(service.findOne(99)).rejects.toBeInstanceOf(NotFoundException);
  });
});
