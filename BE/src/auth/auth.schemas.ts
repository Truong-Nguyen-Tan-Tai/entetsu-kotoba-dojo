import { z } from 'zod';

// Rules from docs/spec/02-api.md, "Auth". Unknown fields are refused (strictObject).
// For now every field is only checked for length (at most MAX_LENGTH), no format (owner's decision 2026-12-18).

export const MAX_LENGTH = 50;

const text = () => z.string().max(MAX_LENGTH);
const fullName = text().trim().min(1);

export const checkNameSchema = z.strictObject({ fullName });
export type CheckName = z.infer<typeof checkNameSchema>;

export const registerSchema = z.strictObject({
  fullName,
  /** Stored in lower case, so sign-in ignores case. Not empty: it is how they sign in. */
  username: text().trim().toLowerCase().min(1),
  password: text().min(1),
  nickname: text().trim().min(1).optional(),
});
export type Register = z.infer<typeof registerSchema>;

export const loginSchema = z.strictObject({
  username: text().trim().toLowerCase().min(1),
  password: text().min(1),
});
export type Login = z.infer<typeof loginSchema>;
