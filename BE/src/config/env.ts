import { existsSync } from 'node:fs';

/** Loads `.env` from the working directory, if there is one. Variables already set in the environment win. */
export function loadEnv(): void {
  if (existsSync('.env')) process.loadEnvFile('.env');
}

export function env(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined)
    throw new Error(`Missing environment variable ${name}`);
  return value;
}

export function corsOrigins(): string[] {
  return env('CORS_ORIGINS', '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}
