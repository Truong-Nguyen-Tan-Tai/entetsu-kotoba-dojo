import { z } from 'zod';
import { isKanaText } from '../content/kana.js';
import { isPatternText } from '../content/patterns.js';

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

const exampleSchema = z.strictObject({
  jp: z
    .string()
    .trim()
    .min(1)
    .max(300)
    .refine(
      isKanaText,
      'Chỉ nhận hiragana, katakana (không kanji, không chữ Latin)',
    ),
  vi: z.string().trim().min(1).max(300),
});
export type PatternExampleBody = z.infer<typeof exampleSchema>;

const structure = z
  .string()
  .trim()
  .min(1)
  .max(200)
  .refine(isPatternText, 'Chỉ nhận kana và ký hiệu như N1, V, A (không kanji)');
const patternMeaning = z.string().trim().min(1).max(1000);
const patternNote = z
  .string()
  .trim()
  .max(500)
  .transform((v) => v || null)
  .nullable()
  .optional();

export const createPatternSchema = z.strictObject({
  lessonId: ref,
  structure,
  meaning: patternMeaning,
  note: patternNote,
  examples: z.array(exampleSchema).max(10).default([]),
});
export type CreatePattern = z.infer<typeof createPatternSchema>;

export const updatePatternSchema = z.strictObject({
  structure: structure.optional(),
  meaning: patternMeaning.optional(),
  note: patternNote,
  isActive: z.boolean().optional(),
  examples: z.array(exampleSchema).max(10).optional(),
});
export type UpdatePattern = z.infer<typeof updatePatternSchema>;
