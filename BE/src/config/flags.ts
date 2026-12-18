import { env } from './env.js';

/**
 * Switches in `.env`, read on every request, so a restart after editing `.env` is enough.
 * `1` turns one on; anything else, or no line, leaves it off.
 */

/** Everyone signed in may add and edit words (docs/spec/07-content-editor.md, "Mở soạn bài"). */
export function contentEditOpen(): boolean {
  return env('CONTENT_EDIT_OPEN', '') === '1';
}
