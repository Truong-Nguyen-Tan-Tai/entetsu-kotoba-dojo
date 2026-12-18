import { type EntityManager, In } from 'typeorm';
import { Pattern } from './pattern.entity.js';

/**
 * Text allowed in a pattern's structure (docs/spec/07-content-editor.md, 7c): kana, the
 * placeholders N, V, A with digits, spaces, wave dashes, Japanese and simple punctuation.
 * No kanji (C4).
 */
const PATTERN_TEXT =
  /^[ぁ-ゖ゛-ゟァ-ヿA-Za-z0-9～〜　 。、？！?!,.()（）/+…〜]+$/u;

export function isPatternText(value: string): boolean {
  return PATTERN_TEXT.test(value);
}

/** The patterns of some lessons, with their examples, by lesson id, in lesson order. */
export async function patternsOf(
  manager: EntityManager,
  lessonIds: number[],
  activeOnly: boolean,
): Promise<Map<number, Pattern[]>> {
  const byLesson = new Map<number, Pattern[]>();
  if (!lessonIds.length) return byLesson;
  const patterns = await manager.find(Pattern, {
    where: {
      lessonId: In(lessonIds),
      ...(activeOnly ? { isActive: true } : {}),
    },
    relations: { examples: true },
    order: { position: 'ASC', examples: { position: 'ASC' } },
  });
  for (const p of patterns) {
    const list = byLesson.get(p.lessonId) ?? [];
    list.push(p);
    byLesson.set(p.lessonId, list);
  }
  return byLesson;
}

export function toPatternDto(p: Pattern) {
  return {
    id: p.id,
    position: p.position,
    structure: p.structure,
    meaning: p.meaning,
    note: p.note,
    examples: (p.examples ?? []).map(({ jp, romaji, vi }) => ({
      jp,
      romaji,
      vi,
    })),
  };
}
