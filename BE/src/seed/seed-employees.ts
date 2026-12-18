import { readFileSync } from 'node:fs';
import { DataSource } from 'typeorm';
import { z } from 'zod';
import { loadEnv } from '../config/env.js';
import { databaseOptions } from '../database/database.options.js';
import { Employee } from '../users/employee.entity.js';
import { nameKey } from '../users/name-key.js';

/** One person in the file. */
const employeeSchema = z.strictObject({
  fullName: z.string().trim().min(1).max(100),
  greetingName: z.string().trim().min(1).max(50),
  level: z.string().trim().min(1).max(16),
  welcomeMessage: z.string().trim().min(1).max(500).nullish(),
  isActive: z.boolean().optional(),
});
const fileSchema = z.array(employeeSchema);

/**
 * Loads the employee list: `npm run seed:employees -- <file.json>` (after `npm run build`).
 * The file stays outside the repository (decision D12), for example:
 *
 *   [{ "fullName": "Nguyễn Tấn Tài", "greetingName": "anh Tài", "level": "N5", "welcomeMessage": null }]
 *
 * People are matched by their normalized name: a new name is added, a known one is updated.
 * Nobody is deleted; to block someone, set `"isActive": false`.
 */
async function seedEmployees() {
  const path = process.argv[2];
  if (!path) {
    console.error('Usage: npm run seed:employees -- <file.json>');
    process.exitCode = 1;
    return;
  }
  const parsed = fileSchema.safeParse(JSON.parse(readFileSync(path, 'utf8')));
  if (!parsed.success) {
    console.error(z.prettifyError(parsed.error));
    process.exitCode = 1;
    return;
  }
  const rows = parsed.data.map((e) => ({
    fullName: e.fullName,
    nameKey: nameKey(e.fullName),
    greetingName: e.greetingName,
    level: e.level,
    welcomeMessage: e.welcomeMessage ?? null,
    isActive: e.isActive ?? true,
  }));
  const seen = new Set<string>();
  for (const row of rows) {
    if (seen.has(row.nameKey)) {
      console.error(
        `Two people have the same name once normalized: "${row.nameKey}". Names must be unique.`,
      );
      process.exitCode = 1;
      return;
    }
    seen.add(row.nameKey);
  }

  loadEnv();
  const dataSource = await new DataSource(databaseOptions()).initialize();
  try {
    await dataSource.runMigrations();
    const counts = await dataSource.transaction(async (manager) => {
      const counts = { added: 0, updated: 0 };
      for (const row of rows) {
        const existing = await manager.findOneBy(Employee, {
          nameKey: row.nameKey,
        });
        if (existing) {
          await manager.update(Employee, { id: existing.id }, row);
          counts.updated++;
        } else {
          await manager.insert(Employee, row);
          counts.added++;
        }
      }
      return counts;
    });
    const total = await dataSource.manager.count(Employee);
    console.log(
      `Employees: ${counts.added} added, ${counts.updated} updated, ${total} in the table.`,
    );
  } finally {
    await dataSource.destroy();
  }
}

await seedEmployees();
