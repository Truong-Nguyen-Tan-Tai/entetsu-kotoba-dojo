import { env } from './env.js';

/**
 * Switches in `.env`, read on every request, so a restart after editing `.env` is enough.
 * `1` turns one on; anything else, or no line, leaves it off.
 */

/** Everyone signed in may add and edit words (docs/spec/07-content-editor.md, "Mở soạn bài"). */
export function contentEditOpen(): boolean {
  return env('CONTENT_EDIT_OPEN', '') === '1';
}

/**
 * Learning needs no account; only admins may sign in, and sign-up is closed
 * (docs/spec/08-public-learning.md, K1, K2).
 */
export function publicLearning(): boolean {
  return env('PUBLIC_LEARNING', '') === '1';
}
