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
export function useMatchGrid<T>(props: { got: T[], selLeft: T | null, selRight: T | null, wrong: [T, T] | null }) {
  function stateOf(side: 'l' | 'r', k: T) {
    if (props.got.includes(k)) return 'got'
    if (props.wrong?.[side === 'l' ? 0 : 1] === k) return 'bad'
    return (side === 'l' ? props.selLeft : props.selRight) === k ? 'sel' : ''
  }
  return { stateOf }
}

export type Stamp = 'ganbatte' | 'yoku' | 'goukaku'
const STAMPS: Record<Stamp, string[]> = { ganbatte: ['がんばって'], yoku: ['よく', 'できました'], goukaku: ['ごうかく'] }

/** Lines of the red ink stamp on a result screen. */
export function useResultStamp(props: { stamp: Stamp }) {
  const lines = computed(() => STAMPS[props.stamp])
  return { lines }
}
