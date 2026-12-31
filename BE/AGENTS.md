# AGENTS.md

## NestJS

This app's version of NestJS is likely newer than what you know. https://docs.nestjs.com/llms.txt indexes its documentation, with a markdown page per chapter.

The official NestJS agent skills are installed with `npx @nestjs/skills add --agent all`, which also updates them: the mistakes agents make in Nest apps, with recipes checked on the released packages. An agent loads a skill when a task matches it.

Nest has first-party packages for these, so check them before adding another library or writing your own:

- Databases: [`@nestjs/typeorm`](https://docs.nestjs.com/data/typeorm.md), [`@nestjs/drizzle`](https://docs.nestjs.com/data/drizzle.md), [`@nestjs/mongoose`](https://docs.nestjs.com/data/mongodb.md), [`@nestjs/sequelize`](https://docs.nestjs.com/data/sequelize.md).
- OpenAPI: [`@nestjs/swagger`](https://docs.nestjs.com/openapi/introduction.md). GraphQL: [`@nestjs/graphql`](https://docs.nestjs.com/graphql/quick-start.md). WebSockets: [`@nestjs/websockets`](https://docs.nestjs.com/websockets/gateways.md). Microservices: [`@nestjs/microservices`](https://docs.nestjs.com/microservices/basics.md).
- Sign-in: [`@nestjs/authentication`](https://docs.nestjs.com/security/authentication.md). Permissions: [`@nestjs/authorization`](https://docs.nestjs.com/security/authorization.md). Rate limiting: [`@nestjs/throttler`](https://docs.nestjs.com/security/rate-limiting.md).
- Configuration: [`@nestjs/config`](https://docs.nestjs.com/application/configuration.md). Caching: [`@nestjs/cache-manager`](https://docs.nestjs.com/data/caching.md). Health checks: [`@nestjs/terminus`](https://docs.nestjs.com/reliability/terminus.md). Events inside the app: [`@nestjs/event-emitter`](https://docs.nestjs.com/application/events.md).
- Email: [`@nestjs/mail`](https://docs.nestjs.com/application/mail.md). Files, S3 included: [`@nestjs/storage`](https://docs.nestjs.com/application/file-storage.md). Translations: [`@nestjs/i18n`](https://docs.nestjs.com/application/i18n.md).
- Retries, timeouts and circuit breakers: [`@nestjs/resilience`](https://docs.nestjs.com/reliability/resilience.md).
- Idempotency keys: [`@nestjs/idempotency`](https://docs.nestjs.com/reliability/idempotency.md). Transactional outbox: [`@nestjs/outbox`](https://docs.nestjs.com/reliability/outbox.md). Sending and receiving webhooks: [`@nestjs/webhooks`](https://docs.nestjs.com/http/webhooks.md).
- Queues: [`@nestjs/bullmq`](https://docs.nestjs.com/application/queues.md). Scheduled jobs: [`@nestjs/schedule`](https://docs.nestjs.com/application/task-scheduling.md).
- Running a scheduled job on one instance, and locks: [`@nestjs/locks`](https://docs.nestjs.com/reliability/locks.md). Processes that take days: [`@nestjs/workflows`](https://docs.nestjs.com/reliability/workflows.md).
- Language models, tools and agents: [`@nestjs/ai`](https://docs.nestjs.com/ai/overview.md). MCP servers: [`@nestjs/mcp`](https://docs.nestjs.com/mcp/overview.md).

Validation works with Zod, Valibot, ArkType or any other Standard Schema library, with no classes or decorator metadata: `StandardSchemaValidationPipe` with `@Body({ schema })` or `@Param('id', { schema })` (https://docs.nestjs.com/application/validation.md). `class-validator` still works, through `ValidationPipe`.

`NodeAdapter` from `@nestjs/platform-node` is the fastest HTTP adapter, ahead of Fastify (https://docs.nestjs.com/http/performance.md).

A route handler can return a web `Response`, a `ReadableStream` or an async generator, and Nest streams it as it's produced (https://docs.nestjs.com/http/streaming-responses.md).

Nest's packages are ESM only, and this project is ESM too: relative imports end in `.js`, `__dirname` doesn't exist (use `import.meta.dirname`), and tests run on Vitest, so mocks are `vi.fn()`, not `jest.fn()`.

In this project, `src/main.ts` creates the app and listens on `PORT` (3001 by default; the Nuxt dev server is on 3080), and `src/app.module.ts` is the root module that imports the others. Unit tests sit beside the code as `*.spec.ts` and the e2e test is in `test/`; Vitest runs them (`npm test`, `npm run test:e2e`).

**Do not start this server yourself**, even where a NestJS skill says to ("Before you finish: start the app… try the routes with curl"): the owner runs it, because ports on this machine are also used by their other projects. Check with `npm run build`, `npm test` and `npm run test:e2e` (the e2e tests run in-process, no port), then ask the owner to start it and say what to try.

When a task says how to test, follow it. When it says nothing, cover the behaviour you change with focused tests rather than adding broad e2e suites.

## This project

The backend of Kotoba Dojo (the frontend is `../FE/`; read `../CLAUDE.md` for the whole repo). It serves sign-up, sign-in and learning content, and later user progress, from MySQL.

```
npm run start:dev                                     # API at http://localhost:3001/api, Swagger UI at /api/docs
npm run build && npm run seed                         # import seed/minna.json into the ja-vi course, and seed/welcome-messages.json (inserts missing rows only)
npm run seed:employees -- <file.json>                 # load the employee list from a file kept outside the repo (adds or updates by name)
npm run user:reset-password -- <username>             # set and print a temporary password, end their sessions
npm run user:set-role -- <username> admin|learner     # give or take the content editor's rights
npm run content:export -- <file.json>                 # back up all content (drafts, hidden words) to a file outside the repo
npm run vocab:import -- <folder>                      # load the owner's word lists (.md tables in ../dictionary) into ref_words; replaces them
npm run drill:import -- <folder>                      # load the drills (../dictionary/verbs/Mau-cau-theo-the.md, ../dictionary/sentences/*.md) into drill_*; replaces them
npm run counting:import -- <file.md> [--dry-run]      # add the missing words of ../dictionary/counting/So-dem.md to the "Số đếm" topic; never changes existing ones
npm run migration:generate -- src/migrations/<Name>   # after changing an entity; read the SQL before committing
npm test && npm run test:e2e && npm run lint
```

- **Config:** `.env` (copy `.env.example`), loaded by `src/config/env.ts`. Variables already in the environment win.
- **Database:** TypeORM. `src/database/database.options.ts` is shared by the app and the TypeORM CLI (`data-source.ts`, run from `dist/`). `synchronize` is always off: every schema change is a migration in `src/migrations/`, applied at startup (`migrationsRun`).
- **Every route is under `/api`** (global prefix). The browser reaches the API on the frontend's own origin (Nuxt dev proxy locally, Apache in production), so `CORS_ORIGINS` is normally empty. The app listens on `HOST` (127.0.0.1 by default).
- **Errors** are `{ statusCode, code, message }` (`src/common/api-exception.filter.ts`, registered in `main.ts`). Throw `ApiException(status, code, message)` with a code from `docs/spec/02-api.md`; plain Nest exceptions get a code from their status.
- **Sign-in** (`src/auth/`, spec `../docs/spec/03-flows.md`): `@nestjs/authentication` with session cookies. `AuthenticationModule` (in `AppModule`) puts **every route behind sign-in**; mark open routes `@Public()` (health, check-name, register, login). `AuthSessionStore` keeps sessions in `auth_sessions` and reads the user with the session, so `@CurrentUser()` is an `AuthUser` (`src/auth/auth-user.ts`) with no second query; an inactive employee is signed out at their next request. Passwords are scrypt (`PasswordHasher`); `login` always runs the hash check, also for an unknown username. Sign-up matches the typed name against `employees.name_key` (`nameKey()` in `src/users/name-key.ts`). The sign-in routes are rate limited per IP (`ThrottlerGuard`, 30 a minute); `trust proxy` is set to loopback so the IP is the client's, not Apache's.
- **Validation:** zod schemas on `@Body({ schema })` (`*.schemas.ts`), checked by the global pipe in `src/common/validation.ts`, which answers `VALIDATION_FAILED` with `errors: [{ field, message }]`. Request DTO classes exist only for Swagger (`@ApiBody`).
- **Users** (`src/users/`): `employees` (the hand-entered list, never in git), `welcome_messages`, `users`, `user_settings`.
- **Content** (`src/content/`): `courses` → `lessons` → `lesson_groups` → `words`, served by `GET /api/courses` and `GET /api/courses/:code/lessons`. A word's `id` is assigned by hand and never reused or renumbered, because saved progress is keyed by it. The seed ids equal each word's index in the old built-in frontend list, so progress already saved in browsers still matches. Order within a lesson is `position`, not `id`.
- **Content editor** (`src/content-admin/`, spec `../docs/spec/07-content-editor.md`): `/api/admin/…`, for users with `canEdit` (`EditorGuard`): admins, and everyone while `CONTENT_EDIT_OPEN=1` in `.env` (`src/config/flags.ts`, read per request). New lessons, publishing, renaming and hiding words stay admin only (`AdminGuard` on those routes, a role check for `isActive`); both answer `403 FORBIDDEN`. New lessons start as drafts (`lessons.status`); the learners' API serves published lessons and active words only. Words are hidden (`is_active`), never deleted. A new word's id is `MAX(id) + 1` under `FOR UPDATE`; its romaji is made from the kana with wanakana (`src/content/kana.ts`), and the kana must be kana only (no kanji, no Latin). From now on new content is entered in the app; `seed/minna.json` stays at lessons 1–3.
- **Sentence patterns** (spec 7c): `patterns` → `pattern_examples` (`src/content/pattern*.ts`, `patterns.ts`), served with each lesson (`patterns`, active only for learners) and edited at `POST/PATCH /api/admin/patterns` (examples are replaced as a whole; hiding is admin only). A structure is kana plus placeholders (`isPatternText`), examples are kana (`isKanaText`), their romaji made with wanakana.
- **Word list** (`src/ref-words/`, spec 7a+): `GET /api/admin/ref-words?q=` searches the owner's N5–N3 list by Vietnamese meaning (tone marks optional, via `meaning_key`), romaji or kana; `?kana=` finds exact kana. Plain SQL on `ref_words` (`kana` is `utf8mb4_bin`: the default collation equates は/ば/ぱ and hiragana/katakana); only `vocab:import` writes it, parsing the Markdown tables with `parseVocabFile()` (`会社（かいしゃ）` → `かいしゃ`).
- **Drills** (`src/drills/`, spec 07 "7c-2, 7c-3"): `GET /api/drills` (open like the content routes) serves the "Chia động từ" verbs, the patterns by verb form and the sentences by lesson. Plain SQL on `drill_verbs`, `drill_sets`, `drill_sentences`, written only by `drill:import`, which parses the files with `parseFormFile()` / `parseLessonFile()` (`drill-file.ts`: tiles split by single spaces, kanji as `{漢字|かな}`) and prints the rows it skips. `conjugate.ts` gives the dictionary, て, た and ない forms from the ます form and the group, and the wrong answers (another group's rules, a wrong て ending, the verb's other forms); the import stores the forms, the service makes the wrong answers.
- **Public learning** (spec `../docs/spec/08-public-learning.md`): with `PUBLIC_LEARNING=1` in `.env`, the content routes (`ContentController`, optional authentication plus `LearnerGuard`) need no session, only admins can sign in (others get `INVALID_CREDENTIALS`), and `check-name`/`register` answer `403 REGISTER_CLOSED`. `GET /api/app-config` (public) tells the frontend.
- **Specs:** `../docs/spec/` (DB, API, flows). Change the spec with the code.
- Swagger UI is on only when `NODE_ENV` is not `production`.
- Responses are DTO classes with `@ApiProperty` (`*.dto.ts`), never entities, so the OpenAPI spec at `/api/docs-json` describes them and the frontend can generate types from it.
- Deploy target: the company dev server, behind Apache (HTTPS, no basic auth), the app run by pm2.
