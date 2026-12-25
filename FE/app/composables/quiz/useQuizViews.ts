/** View logic of the shared quiz pieces in components/quiz/. */

/** Countdown bar for one question; null when there is no time limit. */
export function useTimerBar(props: { tkey: string, ms: number }) {
  const timer = useQuestionTimer()
  const view = computed(() => timer.view(props.tkey, props.ms))
  const tone = computed(() => (!view.value ? '' : view.value.fraction < 0.25 ? 'lo' : view.value.fraction < 0.5 ? 'mid' : ''))
  const width = computed(() => (view.value ? view.value.fraction * 100 + '%' : '0%'))
  const text = computed(() => (!view.value ? '' : view.value.expired ? 'Hết giờ' : Math.ceil(view.value.left / 1000) + ' giây'))
  return { view, tone, width, text }
}

/** Colours answer buttons once the question is answered. */
export function useQuizOptions<T>(props: { correct: T, picked?: T | string | null, answered: boolean }) {
  const stateOf = (v: T) => (!props.answered ? '' : v === props.correct ? 'ok' : v === props.picked ? 'bad' : 'dim')
  return { stateOf }
}

/** State of each button in a two-column match grid. */
export function useMatchGrid<T>(props: { got: T[], selLeft: T | null, selRight: T | null, wrong: [T, T] | null, missed?: T[] }) {
  function stateOf(side: 'l' | 'r', k: T) {
    if (props.missed?.includes(k)) return 'miss'
    if (props.got.includes(k)) return 'got'
    if (props.wrong?.[side === 'l' ? 0 : 1] === k) return 'bad'
    return (side === 'l' ? props.selLeft : props.selRight) === k ? 'sel' : ''
  }
  return { stateOf }
}

/**
 * A result by wrong answers (spec 05, section 5.3): no mistakes is green, some wrong yellow, all
 * wrong red. The stamp, the box and the samurai take that colour.
 */
export type ResultTone = 'ok' | 'mid' | 'bad'
export const resultTone = (wrong: number, total: number): ResultTone =>
  (wrong <= 0 ? 'ok' : total > 0 && wrong >= total ? 'bad' : 'mid')

const STAMP: Record<ResultTone, string[]> = { ok: ['よく', 'できました'], mid: ['もう', 'すこし'], bad: ['がんばろう'] }
const MASCOT: Record<ResultTone, string> = { ok: 'mascot-perfect', mid: 'mascot-some', bad: 'mascot-fail' }
const CHEER: Record<ResultTone, string> = {
  ok: 'Tuyệt vời! Giữ phong độ nhé!',
  mid: 'Khá lắm! Cố thêm chút nữa.',
  bad: 'Đừng nản, mình làm lại nào!',
}

/**
 * The stamp, box colour and samurai of a result header. A test passed with 80% or more stamps
 * ごうかく (`stamp: 'goukaku'`) unless every answer was wrong.
 */
export function useResultStamp(props: { wrong: number, total: number, stamp?: 'goukaku' }) {
  const tone = computed(() => resultTone(props.wrong, props.total))
  return {
    lines: computed(() => (props.stamp === 'goukaku' && tone.value !== 'bad' ? ['ごうかく'] : STAMP[tone.value])),
    tone: computed(() => 'rt-' + tone.value),
    cheerText: computed(() => CHEER[tone.value]),
    /** The samurai picture for the result, from `public/mascot/`. */
    mascot: computed(() => `/mascot/${MASCOT[tone.value]}.svg`),
  }
}
