import type { DataSourceOptions } from 'typeorm';
import { env } from '../config/env.js';
import { MinnaLesson } from '../minna/minna-lesson.entity.js';
import { MinnaWord } from '../minna/minna-word.entity.js';

/** TypeORM glob patterns need forward slashes, also on Windows. */
const here = import.meta.dirname.replaceAll('\\', '/');

/** Shared by the Nest app and the TypeORM CLI (`data-source.ts`), so both see the same schema. */
export function databaseOptions(): DataSourceOptions {
  return {
    type: 'mysql',
    host: env('DB_HOST', 'localhost'),
    port: Number(env('DB_PORT', '3306')),
    username: env('DB_USER'),
    password: env('DB_PASSWORD', ''),
    database: env('DB_NAME'),
    charset: 'utf8mb4_unicode_ci',
    timezone: 'Z',
    entities: [MinnaLesson, MinnaWord],
    migrations: [`${here}/../migrations/*.js`],
    // Never synchronize: it can drop columns and data. Change the schema with migrations.
    synchronize: false,
  };
}
