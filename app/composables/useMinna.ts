import type { MinnaLesson, VocabWord } from '~/data/types'
import { MINNA_LESSONS } from '~/data/ja/minna'

const words: VocabWord[] = MINNA_LESSONS.flatMap(les => les.words.map(([m, r, vi, l]) => ({ m, r, vi, l, b: les.no })))
  .map((w, id) => ({
    ...w,
    id,
    base: furiganaBase(w.m),
    kana: furiganaKana(w.m),
    kanji: /\{/.test(w.m),
    typ: !/[～［。？（]/.test(w.m) && !/ /.test(w.r),
  }))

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
