import { z } from 'zod';
import { isKanaText } from '../content/kana.js';

// Rules from docs/spec/07-content-editor.md, "API". Unknown fields are refused (strictObject).

export const idSchema = z.coerce.number().int().positive();

const kana = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .refine(
    isKanaText,
    'Chỉ nhận hiragana, katakana (không kanji, không chữ Latin)',
  );
const meaning = z.string().trim().min(1).max(200);
const name = z.string().trim().min(1).max(100);
/** An empty note clears it. */
const note = z
  .string()
  .trim()
  .max(200)
  .transform((v) => v || null)
  .nullable()
  .optional();
const ref = z.number().int().positive();

export const createLessonSchema = z.strictObject({
  courseCode: z.string().trim().min(1).max(20),
  kind: z.enum(['lesson', 'topic']).default('lesson'),
  title: name,
});
export type CreateLesson = z.infer<typeof createLessonSchema>;

export const updateLessonSchema = z.strictObject({
  title: name.optional(),
  status: z.enum(['draft', 'published']).optional(),
});
export type UpdateLesson = z.infer<typeof updateLessonSchema>;

export const groupSchema = z.strictObject({ name });
export type GroupBody = z.infer<typeof groupSchema>;

export const createWordSchema = z.strictObject({
  lessonId: ref,
  groupId: ref,
  kana,
  meaning,
  note,
  irregular: z.boolean().optional(),
});
export type CreateWord = z.infer<typeof createWordSchema>;

export const updateWordSchema = z.strictObject({
  kana: kana.optional(),
  meaning: meaning.optional(),
  groupId: ref.optional(),
  note,
  irregular: z.boolean().optional(),
  isActive: z.boolean().optional(),
});
export type UpdateWord = z.infer<typeof updateWordSchema>;
