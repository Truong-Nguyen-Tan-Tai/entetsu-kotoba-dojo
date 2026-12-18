import { DataSource } from 'typeorm';
import { loadEnv } from '../config/env.js';
import { databaseOptions } from '../database/database.options.js';
import { type Role, User } from '../users/user.entity.js';

const ROLES: Role[] = ['learner', 'admin'];

/**
 * Gives or takes the editor's rights (docs/spec/07-content-editor.md, C1):
 * `npm run user:set-role -- <username> admin|learner` (after `npm run build`).
 * Takes effect at the user's next request: the session reads the user each time.
 */
async function setRole() {
  const username = process.argv[2]?.trim().toLowerCase();
  const role = process.argv[3]?.trim() as Role | undefined;
  if (!username || !role || !ROLES.includes(role)) {
    console.error('Usage: npm run user:set-role -- <username> admin|learner');
    process.exitCode = 1;
    return;
  }

  loadEnv();
  const dataSource = await new DataSource(databaseOptions()).initialize();
  try {
    const { affected } = await dataSource.manager.update(
      User,
      { username },
      { role },
    );
    if (!affected) {
      console.error(`No user "${username}".`);
      process.exitCode = 1;
      return;
    }
    console.log(`${username} is now ${role}.`);
  } finally {
    await dataSource.destroy();
  }
}

await setRole();
