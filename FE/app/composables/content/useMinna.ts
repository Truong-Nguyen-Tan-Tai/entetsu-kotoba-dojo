import type { MinnaLesson, VocabWord } from '~/data/types'
import { MINNA_LESSONS } from '~/data/ja/minna'

/**
 * Whether vocabulary is shown with kanji (as ruby, with "read the kanji" questions).
 * Off for now: learners are at N5–N4 level, so words are shown in kana only.
 * The data keeps its {漢字|かな} markup, so turning this on brings kanji back everywhere.
 */
export const SHOW_KANJI = false

const words: VocabWord[] = MINNA_LESSONS.flatMap(les => les.words.map(([m, r, vi, l]) => ({ m, r, vi, l, b: les.no })))
  .map((w, id) => {
    const m = SHOW_KANJI ? w.m : furiganaKana(w.m)
    return {
      ...w,
      m,
      id,
      base: furiganaBase(m),
      kana: furiganaKana(m),
      kanji: /\{/.test(m),
      typ: !/[～［。？（]/.test(m) && !/ /.test(w.r),
    }
  })

const lessons: Record<number, MinnaLesson> = Object.fromEntries(MINNA_LESSONS.map(l => [l.no, l]))

/** Read access to the Minna no Nihongo vocabulary. */
export function useMinna() {
  return {
    words,
    lessons,
    word: (id: number) => words[id]!,
    idsOf: (lessonNo: number) => words.filter(w => w.b === lessonNo).map(w => w.id),
  }
}
