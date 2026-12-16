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

In this project, `src/main.ts` creates the app and listens on `PORT` (3001 by default, so it does not clash with the Nuxt dev server on 3000), and `src/app.module.ts` is the root module that imports the others. Unit tests sit beside the code as `*.spec.ts` and the e2e test is in `test/`; Vitest runs them (`npm test`, `npm run test:e2e`).

When a task says how to test, follow it. When it says nothing, cover the behaviour you change with focused tests rather than adding broad e2e suites.

## This project

The backend of Kotoba Dojo (the frontend is `../FE/`; read `../CLAUDE.md` for the whole repo). It serves learning content, and later user progress and sign-in, from MySQL (MariaDB locally via XAMPP).

```
npm run start:dev                                     # API at http://localhost:3001/api, Swagger UI at /api/docs
npm run build && npm run seed                         # import seed/minna.json into the ja-vi course (inserts missing rows only)
npm run migration:generate -- src/migrations/<Name>   # after changing an entity; read the SQL before committing
npm test && npm run test:e2e && npm run lint
```

- **Config:** `.env` (copy `.env.example`), loaded by `src/config/env.ts`. Variables already in the environment win.
- **Database:** TypeORM. `src/database/database.options.ts` is shared by the app and the TypeORM CLI (`data-source.ts`, run from `dist/`). `synchronize` is always off: every schema change is a migration in `src/migrations/`, applied at startup (`migrationsRun`).
- **Every route is under `/api`** (global prefix). The browser reaches the API on the frontend's own origin (Nuxt dev proxy locally, Apache in production), so `CORS_ORIGINS` is normally empty. The app listens on `HOST` (127.0.0.1 by default).
- **Errors** are `{ statusCode, code, message }` (`src/common/api-exception.filter.ts`, registered in `main.ts`). Throw `ApiException(status, code, message)` with a code from `docs/spec/02-api.md`; plain Nest exceptions get a code from their status.
- **Content** (`src/content/`): `courses` → `lessons` → `lesson_groups` → `words`, served by `GET /api/courses` and `GET /api/courses/:code/lessons`. A word's `id` is assigned by hand and never reused or renumbered, because saved progress is keyed by it. The seed ids equal each word's index in the old built-in frontend list, so progress already saved in browsers still matches. Order within a lesson is `position`, not `id`.
- **Specs:** `../docs/spec/` (DB, API, flows). Change the spec with the code.
- Swagger UI is on only when `NODE_ENV` is not `production`.
- Responses are DTO classes with `@ApiProperty` (`*.dto.ts`), never entities, so the OpenAPI spec at `/api/docs-json` describes them and the frontend can generate types from it.
- Deploy target: the company dev server, behind Apache (HTTPS, and basic auth until the app's own login is live), the app run by pm2.
