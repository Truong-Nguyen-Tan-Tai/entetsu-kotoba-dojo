import type { DrillForm, VerbForm } from '~/data/types'

/**
 * The "Ngữ pháp" page (docs/spec/07-content-editor.md, "7c-2, 7c-3"): the "Chia động từ" drill.
 * "Ghép câu" comes in 7c-3. No timer (D6). State lives for the whole visit, as in the other sections.
 */

/** Choose among four answers, or type the romaji. */
export type ConjQType = 'choose' | 'type'
export const CONJ_QTYPES: ConjQType[] = ['choose', 'type']
/** Forms the drill can ask for, in the order shown; ます is the question (D7). */
export const CONJ_FORMS: VerbForm[] = ['te', 'nai', 'ta', 'dict']
/** Questions in one round. */
export const CONJ_ROUND = 10

export interface ConjStep {
  /** The verb, by its ます form in kana. */
  v: string
  f: VerbForm
  t: ConjQType
  /** The answer given, in kana. */
  ans?: string
  ok?: boolean
}

export interface ConjRun {
  m: 'run' | 'end'
  uid: number
  steps: ConjStep[]
  i: number
}
export type GrammarGame = { m: 'idle' } | ConjRun

const drills = useDrills()
const progress = useProgress()

const savedForms = (progress.data.gforms ?? []).filter(f => CONJ_FORMS.includes(f))
const savedTypes = (progress.data.gq ?? []).filter(t => CONJ_QTYPES.includes(t))
const game = ref<GrammarGame>({ m: 'idle' })
const ui = reactive({
  /** Forms the drill asks for; never empty. */
  forms: (savedForms.length ? savedForms : ['te']) as VerbForm[],
  /** Question types that are on; never empty. */
  types: (savedTypes.length ? savedTypes : [...CONJ_QTYPES]) as ConjQType[],
  /** Form whose sentence patterns the right-hand list shows. */
  board: 'te' as DrillForm,
  pane: 'play' as 'play' | 'board',
})
let uid = 0

const keyOf = (st: { v: string, f: VerbForm }) => `${st.v}:${st.f}`

/** Every verb in every form that is on, as progress keys. */
const pool = computed(() => drills.verbs.flatMap(v => ui.forms.map(f => keyOf({ v: v.kana, f }))))

/** Turns an item of a list on or off; the last one that is on stays on. */
function toggled<T>(all: T[], on: T[], x: T): T[] {
  const isOn = on.includes(x)
  if (isOn && on.length === 1) return on
  return all.filter(y => (y === x ? !isOn : on.includes(y)))
}

function toggleForm(f: VerbForm) {
  ui.forms = toggled(CONJ_FORMS, ui.forms, f)
  progress.data.gforms = [...ui.forms]
}

function toggleType(t: ConjQType) {
  ui.types = toggled(CONJ_QTYPES, ui.types, t)
  progress.data.gq = [...ui.types]
}

const pickType = () => ui.types[(Math.random() * ui.types.length) | 0]!

/** A round of the forms that are on, weak ones more often; or the given questions again (a retry of the wrong ones). */
function startConj(again?: ConjStep[]) {
  ui.pane = 'play'
  const steps: ConjStep[] = again
    ? shuffle(again.map(s => ({ v: s.v, f: s.f, t: pickType() })))
    : progress.sampleConj(pool.value, CONJ_ROUND).map((k) => {
        const [v, f] = k.split(':') as [string, VerbForm]
        return { v, f, t: pickType() }
      })
  if (!steps.length) return
  game.value = { m: 'run', uid: ++uid, steps, i: 0 }
}

/** Answer options are drawn once per question and cached outside reactive state. */
const optionCache = new WeakMap<object, string[]>()
function options(st: ConjStep): string[] {
  const cached = optionCache.get(toRaw(st))
  if (cached) return cached
  const verb = drills.verb(st.v)
  const opts = shuffle([verb.forms[st.f], ...verb.wrong[st.f]])
  optionCache.set(toRaw(st), opts)
  return opts
}

/** Answers the current question with kana (a picked option, or the typed romaji made kana). */
function answer(kana: string) {
  const g = game.value
  if (g.m !== 'run') return
  const st = g.steps[g.i]
  if (!st || st.ans !== undefined) return
  const ok = kana === drills.verb(st.v).forms[st.f]
  st.ans = kana
  st.ok = ok
  progress.recordConj(keyOf(st), ok)
  if (ok) {
    const i = g.i
    setTimeout(() => {
      const h = game.value
      if (h.m === 'run' && h.uid === g.uid && h.i === i) next()
    }, 650)
  }
}

function next() {
  const g = game.value
  if (g.m !== 'run' || g.steps[g.i]?.ans === undefined) return
  g.i++
  if (g.i >= g.steps.length) g.m = 'end'
}

function toMenu() {
  game.value = { m: 'idle' }
}

export function useGrammarGame() {
  return {
    game, ui, pool, keyOf,
    /** Loading state of the drills; the page is usable only when 'ready'. */
    contentStatus: computed(() => drills.status),
    reloadContent: drills.load,
    toggleForm, toggleType, startConj, options, answer, next, toMenu,
    /** Resets the page when the learner leaves it. */
    leave: toMenu,
  }
}
