import { randomInt } from 'node:crypto';
import { PasswordHasher } from '@nestjs/authentication';
import { DataSource } from 'typeorm';
import { AuthSession } from '../auth/auth-session.entity.js';
import { loadEnv } from '../config/env.js';
import { databaseOptions } from '../database/database.options.js';
import { User } from '../users/user.entity.js';

/** No look-alikes (0/O, 1/l/I), so it can be read out or copied by hand. */
const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

/**
 * Forgotten password, until there is an admin screen (docs/spec/03-flows.md, section 2):
 * `npm run user:reset-password -- <username>` (after `npm run build`). Sets a temporary
 * password, prints it once, and signs the user out everywhere.
 */
async function resetPassword() {
  const username = process.argv[2]?.trim().toLowerCase();
  if (!username) {
    console.error('Usage: npm run user:reset-password -- <username>');
    process.exitCode = 1;
    return;
  }

  loadEnv();
  const dataSource = await new DataSource(databaseOptions()).initialize();
  try {
    const user = await dataSource.manager.findOneBy(User, { username });
    if (!user) {
      console.error(`No user "${username}".`);
      process.exitCode = 1;
      return;
    }
    const password = Array.from(
      { length: 10 },
      () => ALPHABET[randomInt(ALPHABET.length)],
    ).join('');
    // Same default cost as the app's PasswordHasher (AuthenticationModule sets no `password` option).
    const passwordHash = await new PasswordHasher().hash(password);
    await dataSource.transaction(async (manager) => {
      await manager.update(User, { id: user.id }, { passwordHash });
      await manager.delete(AuthSession, { userId: user.id });
    });
    console.log(
      `Temporary password for ${username}: ${password}\nAll their sessions were ended.`,
    );
  } finally {
    await dataSource.destroy();
  }
}

await resetPassword();
