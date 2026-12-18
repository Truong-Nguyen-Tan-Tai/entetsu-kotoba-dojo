import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { AuthenticationModule, PasswordHasher } from '@nestjs/authentication';
import { ThrottlerModule } from '@nestjs/throttler';
import { getDataSourceToken, getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppConfigController } from '../src/app-config.controller.js';
import { AppController } from '../src/app.controller.js';
import { ContentController } from '../src/content/content.controller.js';
import { ContentService } from '../src/content/content.service.js';
import { AuthSession } from '../src/auth/auth-session.entity.js';
import { AuthSessionStore } from '../src/auth/auth-session.store.js';
import { AuthController } from '../src/auth/auth.controller.js';
import { AuthService } from '../src/auth/auth.service.js';
import { SessionAuth } from '../src/auth/session-auth.provider.js';
import { ApiExceptionFilter } from '../src/common/api-exception.filter.js';
import { validationPipe } from '../src/common/validation.js';
import { Employee } from '../src/users/employee.entity.js';
import { User } from '../src/users/user.entity.js';
import { WelcomeMessage } from '../src/users/welcome-message.entity.js';
import { AdminGuard } from '../src/auth/admin.guard.js';
import { ContentAdminController } from '../src/content-admin/content-admin.controller.js';
import { ContentAdminService } from '../src/content-admin/content-admin.service.js';
import { RefWordsController } from '../src/ref-words/ref-words.controller.js';
import { RefWordsService } from '../src/ref-words/ref-words.service.js';

// The real HTTP stack (global guard, session cookie, AuthSessionStore, errors), with the
// tables replaced by in-memory fakes so it runs without MySQL.

const hasher = new PasswordHasher({ logN: 10 });
const employee = {
  id: 3,
  fullName: 'Nguyễn Tấn Tài',
  greetingName: 'anh Tài',
  level: 'N5',
  welcomeMessage: null,
  isActive: true,
} as Employee;

function fakeSessions(user: User) {
  const rows = new Map<string, AuthSession>();
  const matches = (row: AuthSession, where: Record<string, unknown>) =>
    Object.entries(where).every(([key, value]) =>
      typeof value === 'object'
        ? true
        : row[key as keyof AuthSession] === value,
    );
  return {
    rows,
    findOne: ({ where }: { where: { id: string } }) => {
      const row = rows.get(where.id);
      return Promise.resolve(row && { ...row, user });
    },
    insert: (row: AuthSession) => {
      rows.set(row.id, row);
      return Promise.resolve();
    },
    update: (where: { id: string }, values: Partial<AuthSession>) => {
      const row = rows.get(where.id);
      if (row) Object.assign(row, values);
      return Promise.resolve({ affected: row ? 1 : 0 });
    },
    delete: (where: Record<string, unknown>) => {
      let affected = 0;
      for (const [id, row] of rows) {
        if (matches(row, where) && !('expiresAt' in where)) {
          rows.delete(id);
          affected++;
        }
      }
      return Promise.resolve({ affected });
    },
    findBy: (where: Record<string, unknown>) =>
      Promise.resolve([...rows.values()].filter((row) => matches(row, where))),
  };
}

describe('Auth (e2e)', () => {
  let app: INestApplication<App>;
  let sessions: ReturnType<typeof fakeSessions>;
  let user: User;
  const editor = {
    findLessons: vi.fn(),
    createWord: vi.fn(),
    createPattern: vi.fn(),
  };
  const refWords = { search: vi.fn(), byKana: vi.fn() };
  const content = { findCourses: vi.fn(), findLessons: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    user = {
      id: 7,
      employeeId: 3,
      username: 'tai.nguyen',
      passwordHash: await hasher.hash('matkhau123'),
      nickname: null,
      leaderboardName: 'full_name',
      role: 'learner',
      localImportedAt: null,
      employee,
    } as unknown as User;
    sessions = fakeSessions(user);
    const queryBuilder = {
      addSelect: () => queryBuilder,
      innerJoinAndSelect: () => queryBuilder,
      where: (_sql: string, params: { username: string }) => {
        queryBuilder.found = params.username === user.username ? user : null;
        return queryBuilder;
      },
      found: null as User | null,
      getOne: () => Promise.resolve(queryBuilder.found),
    };

    const moduleFixture = await Test.createTestingModule({
      imports: [
        // Supertest talks plain HTTP to 127.0.0.1, which is not localhost: no Secure cookie.
        AuthenticationModule.forRoot({
          session: { cookie: { secure: false } },
        }),
        ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
      ],
      controllers: [
        AppController,
        AppConfigController,
        ContentController,
        AuthController,
        ContentAdminController,
        RefWordsController,
      ],
      providers: [
        AdminGuard,
        { provide: ContentAdminService, useValue: editor },
        { provide: RefWordsService, useValue: refWords },
        { provide: ContentService, useValue: content },
        AuthService,
        AuthSessionStore,
        SessionAuth,
        { provide: getRepositoryToken(AuthSession), useValue: sessions },
        {
          provide: getRepositoryToken(Employee),
          useValue: { findOneBy: () => Promise.resolve(null) },
        },
        {
          provide: getRepositoryToken(User),
          useValue: {
            createQueryBuilder: () => queryBuilder,
            update: () => Promise.resolve(),
          },
        },
        { provide: getRepositoryToken(WelcomeMessage), useValue: {} },
        { provide: getDataSourceToken(), useValue: {} },
      ],
    })
      .overrideProvider(PasswordHasher)
      .useValue(hasher)
      .compile();
    app = moduleFixture.createNestApplication({ logger: false });
    app.setGlobalPrefix('api');
    app.useGlobalFilters(new ApiExceptionFilter());
    app.useGlobalPipes(validationPipe());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('content editor (admin only)', () => {
    async function signedIn() {
      const agent = request.agent(app.getHttpServer());
      await agent
        .post('/api/auth/login')
        .send({ username: 'tai.nguyen', password: 'matkhau123' })
        .expect(200);
      return agent;
    }

    it('answers 401 without a session and 403 FORBIDDEN to a learner', async () => {
      await request(app.getHttpServer())
        .get('/api/admin/courses/ja-vi/lessons')
        .expect(401);
      const agent = await signedIn();
      const res = await agent
        .get('/api/admin/courses/ja-vi/lessons')
        .expect(403);
      expect(res.body.code).toBe('FORBIDDEN');
      expect(editor.findLessons).not.toHaveBeenCalled();
    });

    it('lets an admin in, and checks that a word is kana only', async () => {
      user.role = 'admin';
      editor.findLessons.mockResolvedValue([]);
      const agent = await signedIn();
      await agent.get('/api/admin/courses/ja-vi/lessons').expect(200);

      const bad = await agent
        .post('/api/admin/words')
        .send({ lessonId: 1, groupId: 1, kana: '会社', meaning: 'công ty' })
        .expect(400);
      expect(bad.body.errors).toEqual([
        expect.objectContaining({ field: 'kana' }),
      ]);

      editor.createWord.mockResolvedValue({ id: 132 });
      await agent
        .post('/api/admin/words')
        .send({ lessonId: 1, groupId: 1, kana: 'かいしゃ', meaning: 'công ty' })
        .expect(201);
      expect(editor.createWord).toHaveBeenCalledWith(
        expect.objectContaining({ kana: 'かいしゃ', meaning: 'công ty' }),
        7,
      );
    });

    it('opens adding words to everyone with CONTENT_EDIT_OPEN=1, not lessons or hiding', async () => {
      process.env.CONTENT_EDIT_OPEN = '1';
      try {
        const agent = await signedIn();
        const me = await agent.get('/api/auth/me').expect(200);
        expect(me.body.user).toMatchObject({ role: 'learner', canEdit: true });

        editor.findLessons.mockResolvedValue([]);
        await agent.get('/api/admin/courses/ja-vi/lessons').expect(200);
        editor.createWord.mockResolvedValue({ id: 132 });
        await agent
          .post('/api/admin/words')
          .send({
            lessonId: 1,
            groupId: 1,
            kana: 'かいしゃ',
            meaning: 'công ty',
          })
          .expect(201);

        const lesson = await agent
          .post('/api/admin/lessons')
          .send({ courseCode: 'ja-vi', title: 'Bài 4' })
          .expect(403);
        expect(lesson.body.code).toBe('FORBIDDEN');
        await agent
          .patch('/api/admin/words/132')
          .send({ isActive: false })
          .expect(403);
      } finally {
        delete process.env.CONTENT_EDIT_OPEN;
      }
    });

    it('checks a pattern: kana and placeholders, kana examples', async () => {
      user.role = 'admin';
      const agent = await signedIn();
      const bad = await agent
        .post('/api/admin/patterns')
        .send({
          lessonId: 1,
          structure: 'N1 は N2 です',
          meaning: 'N1 là N2',
          examples: [{ jp: '私は がくせいです', vi: 'Tôi là sinh viên.' }],
        })
        .expect(400);
      expect(bad.body.errors).toEqual([
        expect.objectContaining({ field: 'examples.0.jp' }),
      ]);
      editor.createPattern.mockResolvedValue({ id: 5 });
      await agent
        .post('/api/admin/patterns')
        .send({
          lessonId: 1,
          structure: 'N1 は N2 です',
          meaning: 'N1 là N2',
          examples: [{ jp: 'わたしは がくせいです', vi: 'Tôi là sinh viên.' }],
        })
        .expect(201);
    });

    it('searches the word list for admins only', async () => {
      const agent = await signedIn();
      await agent
        .get('/api/admin/ref-words')
        .query({ q: 'cong ty' })
        .expect(403);

      user.role = 'admin';
      refWords.search.mockResolvedValue({ loaded: true, words: [] });
      refWords.byKana.mockResolvedValue({ loaded: true, words: [] });
      await agent
        .get('/api/admin/ref-words')
        .query({ q: 'cong ty' })
        .expect(200);
      expect(refWords.search).toHaveBeenCalledWith('cong ty');
      await agent
        .get('/api/admin/ref-words')
        .query({ kana: 'かいしゃ' })
        .expect(200);
      expect(refWords.byKana).toHaveBeenCalledWith('かいしゃ');

      const none = await agent.get('/api/admin/ref-words').expect(400);
      expect(none.body.code).toBe('VALIDATION_FAILED');
      const latin = await agent
        .get('/api/admin/ref-words')
        .query({ kana: 'kaisha' })
        .expect(400);
      expect(latin.body.code).toBe('VALIDATION_FAILED');
    });
  });

  describe('public learning (PUBLIC_LEARNING=1)', () => {
    afterEach(() => {
      delete process.env.PUBLIC_LEARNING;
    });

    it('needs a session for the content while it is off', async () => {
      await request(app.getHttpServer()).get('/api/courses').expect(401);
      const config = await request(app.getHttpServer())
        .get('/api/app-config')
        .expect(200);
      expect(config.body).toEqual({ publicLearning: false });
    });

    it('serves the content to anyone, lets only admins sign in, closes sign-up', async () => {
      process.env.PUBLIC_LEARNING = '1';
      const server = app.getHttpServer();
      const config = await request(server).get('/api/app-config').expect(200);
      expect(config.body).toEqual({ publicLearning: true });

      content.findLessons.mockResolvedValue([]);
      await request(server).get('/api/courses/ja-vi/lessons').expect(200);

      const learner = await request(server)
        .post('/api/auth/login')
        .send({ username: 'tai.nguyen', password: 'matkhau123' })
        .expect(401);
      expect(learner.body.code).toBe('INVALID_CREDENTIALS');

      user.role = 'admin';
      await request(server)
        .post('/api/auth/login')
        .send({ username: 'tai.nguyen', password: 'matkhau123' })
        .expect(200);

      const closed = await request(server)
        .post('/api/auth/check-name')
        .send({ fullName: 'Người Lạ' })
        .expect(403);
      expect(closed.body.code).toBe('REGISTER_CLOSED');
    });
  });

  it('keeps /api/health public', () => {
    return request(app.getHttpServer()).get('/api/health').expect(200);
  });

  it('answers 401 UNAUTHENTICATED without a session', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/auth/me')
      .expect(401);
    expect(res.body).toMatchObject({
      statusCode: 401,
      code: 'UNAUTHENTICATED',
    });
  });

  it('signs in, reads /me with the cookie, and signs out', async () => {
    const agent = request.agent(app.getHttpServer());
    const login = await agent
      .post('/api/auth/login')
      .send({ username: ' Tai.Nguyen ', password: 'matkhau123' })
      .expect(200);
    expect(login.body.user).toMatchObject({
      id: 7,
      username: 'tai.nguyen',
      fullName: 'Nguyễn Tấn Tài',
    });
    expect(String(login.headers['set-cookie'])).toMatch(/HttpOnly/i);
    expect(sessions.rows.size).toBe(1);

    const me = await agent.get('/api/auth/me').expect(200);
    expect(me.body.user.greetingName).toBe('anh Tài');

    await agent.post('/api/auth/logout').expect(204);
    expect(sessions.rows.size).toBe(0);
    await agent.get('/api/auth/me').expect(401);
  });

  it('answers 401 INVALID_CREDENTIALS for a wrong password', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ username: 'tai.nguyen', password: 'sai-mat-khau' })
      .expect(401);
    expect(res.body.code).toBe('INVALID_CREDENTIALS');
  });

  it('answers 204 to a logout without a session', () => {
    return request(app.getHttpServer()).post('/api/auth/logout').expect(204);
  });

  it('answers 400 VALIDATION_FAILED with the fields, and refuses unknown fields', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ fullName: 'x', username: 'a'.repeat(51), password: '' })
      .expect(400);
    expect(res.body.code).toBe('VALIDATION_FAILED');
    expect(res.body.errors.map((e: { field: string }) => e.field)).toEqual(
      expect.arrayContaining(['username', 'password']),
    );

    const extra = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ username: 'a', password: 'b', role: 'admin' })
      .expect(400);
    expect(extra.body.code).toBe('VALIDATION_FAILED');
  });

  it('answers 404 EMPLOYEE_NOT_FOUND for a name not on the list', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/auth/check-name')
      .send({ fullName: 'Người Lạ' })
      .expect(404);
    expect(res.body.code).toBe('EMPLOYEE_NOT_FOUND');
  });
});
