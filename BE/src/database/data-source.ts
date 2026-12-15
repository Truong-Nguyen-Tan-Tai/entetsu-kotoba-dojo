import { DataSource } from 'typeorm';
import { loadEnv } from '../config/env.js';
import { databaseOptions } from './database.options.js';

// Used by the TypeORM CLI (npm run migration:*), from the build in dist/.
loadEnv();
export default new DataSource(databaseOptions());
