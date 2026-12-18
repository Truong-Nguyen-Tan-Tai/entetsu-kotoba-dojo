import type { DataSourceOptions } from 'typeorm';
import { env } from '../config/env.js';
import { Course } from '../content/course.entity.js';
import { LessonGroup } from '../content/lesson-group.entity.js';
import { Lesson } from '../content/lesson.entity.js';
import { PatternExample } from '../content/pattern-example.entity.js';
import { Pattern } from '../content/pattern.entity.js';
import { Word } from '../content/word.entity.js';
import { AuthSession } from '../auth/auth-session.entity.js';
import { Employee } from '../users/employee.entity.js';
import { UserSettings } from '../users/user-settings.entity.js';
import { User } from '../users/user.entity.js';
import { WelcomeMessage } from '../users/welcome-message.entity.js';

/** TypeORM glob patterns need forward slashes, also on Windows. */
const here = import.meta.dirname.replaceAll('\\', '/');

/** Shared by the Nest app and the TypeORM CLI (`data-source.ts`), so both see the same schema. */
export function databaseOptions(): DataSourceOptions {
  const host = env('DB_HOST', 'localhost');
  return {
    type: 'mysql',
    host,
    // MySQL 8 signs users in with caching_sha2_password, which on a plain (non-TLS) connection
    // needs the server's public key. mysql2 refuses to fetch it, since on a network someone could
    // swap the key. On the same machine (loopback) there is no network path, so allow it there only.
    extra: {
      allowPublicKeyRetrieval: isLoopback(host),
      // Idle connections in the pool get cut by the network or the server (wait_timeout); the next
      // query on one then fails with "read ECONNRESET". mysql2 only closes idle connections when
      // maxIdle is below the pool size (10): then any connection idle longer than idleTimeout is
      // closed and a fresh one opened when needed. TCP keep-alive probes keep the rest open.
      maxIdle: 2,
      idleTimeout: 30_000,
      enableKeepAlive: true,
      keepAliveInitialDelay: 10_000,
    },
    port: Number(env('DB_PORT', '3306')),
    username: env('DB_USER'),
    password: env('DB_PASSWORD', ''),
    database: env('DB_NAME'),
    charset: 'utf8mb4_unicode_ci',
    timezone: 'Z',
    entities: [
      Course,
      Lesson,
      LessonGroup,
      Word,
      Pattern,
      PatternExample,
      Employee,
      WelcomeMessage,
      User,
      UserSettings,
      AuthSession,
    ],
    migrations: [`${here}/../migrations/*.js`],
    // Never synchronize: it can drop columns and data. Change the schema with migrations.
    synchronize: false,
  };
}

function isLoopback(host: string): boolean {
  return ['localhost', '127.0.0.1', '::1'].includes(host);
}
