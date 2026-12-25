import type { ApiDrillVerb, ApiPattern, DrillForm, VerbForm } from '~/data/types'
import type { ConjQType, ConjRun, ConjStep } from './useGrammarGame'
import { CONJ_FORMS, CONJ_QTYPES, CONJ_ROUND } from './useGrammarGame'

export const FORM_NAME: Record<DrillForm, string> = { masu: 'ます', te: 'て', nai: 'ない', ta: 'た', dict: 'từ điển' }
const QTYPE_NAME: Record<ConjQType, string> = { choose: 'Chọn đáp án', type: 'Gõ romaji' }
const GROUP_NAME = { 1: 'nhóm I', 2: 'nhóm II', 3: 'nhóm III' } as const

/** Group I て/た endings, by the last kana of the ます stem. */
const GODAN_TE: { kana: string, te: string }[] = [
  { kana: 'い, ち, り', te: 'って' },
  { kana: 'み, び, に', te: 'んで' },
  { kana: 'き', te: 'いて' },
  { kana: 'ぎ', te: 'いで' },
  { kana: 'し', te: 'して' },
]
const ENDING_II: Record<VerbForm, string> = { dict: 'る', te: 'て', ta: 'た', nai: 'ない' }
const SURU: Record<VerbForm, string> = { dict: 'する', te: 'して', ta: 'した', nai: 'しない' }
const KURU: Record<VerbForm, string> = { dict: 'くる', te: 'きて', ta: 'きた', nai: 'こない' }
const toTa = (te: string) => te.replace(/て$/, 'た').replace(/で$/, 'だ')

/** The rule that gives a verb's form, shown after a wrong answer: `Nhóm II: bỏ ます, thêm て`. */
export function ruleOf(v: ApiDrillVerb, f: VerbForm): string {
  if (v.exceptions.includes(f)) return `Ngoại lệ, không theo quy tắc: ${v.kana} → ${v.forms[f]}`
  if (v.group === 2) return `Nhóm II: bỏ ます, thêm ${ENDING_II[f]}`
  if (v.group === 3) return `Nhóm III: します → ${SURU[f]}, きます → ${KURU[f]}`
  const last = v.kana.slice(-3, -2)
  if (f === 'dict') return `Nhóm I: âm cuối hàng い đổi sang hàng う (${last} → ${v.forms.dict.slice(-1)})`
  if (f === 'nai') return `Nhóm I: âm cuối hàng い đổi sang hàng あ rồi thêm ない (${last} → ${v.forms.nai.slice(-3, -2)})`
  const row = GODAN_TE.find(r => r.kana.split(', ').includes(last))
  return row ? `Nhóm I: ${row.kana} → ${f === 'te' ? row.te : toTa(row.te)}` : `Nhóm I: ${v.kana} → ${v.forms[f]}`
}

/**
 * Wiring of the /ja/grammar page: loads the drills, handles the keyboard (1–4 picks an option,
 * Enter continues) and resets the page when the learner leaves it. Call once, from the page.
 */
export function useGrammarPage() {
  const gg = useGrammarGame()
  const drills = useDrills()
  const progress = useProgress()

  progress.data.sec = 'grammar'
  void drills.load()

  function onKey(e: KeyboardEvent) {
    const g = gg.game.value
    if (g.m !== 'run') return
    const st = g.steps[g.i]!
    const id = (e.target as HTMLElement | null)?.id
    if (st.t === 'choose' && st.ans === undefined && /^[1-4]$/.test(e.key)) return gg.answer(gg.options(st)[+e.key - 1]!)
    if (e.key === 'Enter' && id !== 'lgo' && id !== 'ginp' && st.ans !== undefined) {
      e.preventDefault()
      gg.next()
    }
  }

  onMounted(() => document.addEventListener('keydown', onKey))
  onBeforeUnmount(() => {
    document.removeEventListener('keydown', onKey)
    gg.leave()
  })

  return {
    game: gg.game,
    ui: gg.ui,
    ready: computed(() => gg.contentStatus.value === 'ready'),
    failed: computed(() => gg.contentStatus.value === 'error'),
    /** Loaded, but `drill:import` has not run yet. */
    empty: computed(() => !drills.verbs.length && !drills.lessons.length),
    retry: () => { void gg.reloadContent() },
    running: computed(() => gg.game.value.m === 'run'),
    playClass: computed(() => (gg.game.value.m === 'idle' ? 'vleft' : 'box')),
    backLabel: computed(() => (gg.game.value.m === 'idle' ? 'Trang chủ' : 'Ngữ pháp')),
    back: computed(() => (gg.game.value.m === 'idle' ? undefined : gg.toMenu)),
  }
}

/** Menu of the page: the "Ghép câu" card (7c-3) and the "Chia động từ" card with its options. */
export function useGrammarIdle() {
  const gg = useGrammarGame()
  const drills = useDrills()
  const progress = useProgress()

  const forms = computed(() => CONJ_FORMS.map((f) => {
    const on = gg.ui.forms.includes(f)
    return { value: f, label: `Thể ${FORM_NAME[f]}`, on, locked: on && gg.ui.forms.length === 1 }
  }))
  const types = computed(() => CONJ_QTYPES.map((t) => {
    const on = gg.ui.types.includes(t)
    return { value: t, label: QTYPE_NAME[t], on, locked: on && gg.ui.types.length === 1 }
  }))
  const weak = computed(() => gg.pool.value.filter(progress.conjWeak).length)
  return {
    forms, types,
    toggleForm: gg.toggleForm,
    toggleType: gg.toggleType,
    /** `51 động từ · 2 thể`, and how many of those are often missed. */
    summary: computed(() => `${drills.verbs.length} động từ · ${gg.ui.forms.length} thể`),
    weak,
    startText: computed(() => `Bắt đầu · ${Math.min(CONJ_ROUND, gg.pool.value.length)} câu`),
    startDisabled: computed(() => !gg.pool.value.length),
    start: () => gg.startConj(),
    lessonCount: computed(() => drills.lessons.length),
    sentenceCount: computed(() => drills.lessons.reduce((n, l) => n + l.sentences.length, 0)
      + drills.forms.reduce((n, f) => n + f.patterns.reduce((m, p) => m + p.sentences.length, 0), 0)),
  }
}

/** One question of the "Chia động từ" drill. */
export function useConjStepView(props: { g: ConjRun }) {
  const gg = useGrammarGame()
  const drills = useDrills()

  const st = computed(() => props.g.steps[props.g.i]!)
  const verb = computed(() => drills.verb(st.value.v))
  const total = computed(() => props.g.steps.length)
  const answered = computed(() => st.value.ans !== undefined)
  const count = computed(() => `${Math.min(props.g.i + 1, total.value)}/${total.value}`)

  const typed = ref('')
  watch(() => props.g.i, () => { typed.value = '' })
  /** The romaji typed so far, as kana: shown under the box. */
  const preview = computed(() => romajiToKana(typed.value.trim().toLowerCase()))
  function submit() {
    if (isKanaText(preview.value)) gg.answer(preview.value)
  }
  return {
    st, verb, answered, typed, preview, submit,
    count,
    started: computed(() => props.g.i > 0 || answered.value),
    title: computed(() => `Chia động từ · ${count.value}`),
    fraction: computed(() => props.g.i / total.value),
    groupName: computed(() => GROUP_NAME[verb.value.group]),
    prompt: computed(() => `Thể ${FORM_NAME[st.value.f]} là gì?`),
    cardState: computed(() => (answered.value ? (st.value.ok ? 'ok' : 'bad') : '')),
    right: computed(() => verb.value.forms[st.value.f]),
    rule: computed(() => ruleOf(verb.value, st.value.f)),
    options: computed(() => gg.options(st.value)),
    answer: gg.answer, next: gg.next, toMenu: gg.toMenu,
    giveUp: () => gg.answer(''),
  }
}

/** Result of a "Chia động từ" round. */
export function useGrammarEnd(props: { g: ConjRun }) {
  const gg = useGrammarGame()
  const drills = useDrills()

  const wrongSteps = computed(() => props.g.steps.filter(s => !s.ok))
  const total = computed(() => props.g.steps.length)
  const ok = computed(() => total.value - wrongSteps.value.length)
  const wrong = computed(() => wrongSteps.value.map((s: ConjStep) => {
    const v = drills.verb(s.v)
    return { key: gg.keyOf(s), masu: v.masu, meaning: v.meaning, form: `Thể ${FORM_NAME[s.f]}`, right: v.forms[s.f], rule: ruleOf(v, s.f) }
  }))
  return {
    ok, total, wrong,
    title: computed(() => (wrongSteps.value.length ? 'Xong lượt!' : 'Không sai câu nào!')),
    again: () => gg.startConj(),
    retryWrong: () => gg.startConj(wrongSteps.value),
    toMenu: gg.toMenu,
  }
}

/**
 * Right-hand list: the sentence patterns of one form (spec 07, "7c-2, 7c-3"), in the shape of the
 * vocab "Mẫu câu" tab so `<PatternList>` shows them.
 */
export function useGrammarBoard() {
  const gg = useGrammarGame()
  const drills = useDrills()

  const tabs = computed(() => drills.forms.map(f => ({
    value: f.form, label: `Thể ${FORM_NAME[f.form]}`, n: f.patterns.length,
  })))
  watch(tabs, (t) => {
    if (t.length && !t.some(x => x.value === gg.ui.board)) gg.ui.board = t[0]!.value
  }, { immediate: true })
  const patterns = computed<ApiPattern[]>(() => {
    const f = drills.forms.find(x => x.form === gg.ui.board)
    return (f?.patterns ?? []).map((p, i) => ({
      id: i,
      position: i,
      structure: p.structure,
      meaning: p.meaning ?? '',
      note: null,
      examples: p.sentences.map(s => ({ jp: s.kana, romaji: romajiOfKana(s.kana), vi: s.vi })),
    }))
  })
  return {
    ui: gg.ui, tabs, patterns,
    setTab: (f: DrillForm) => { gg.ui.board = f },
  }
}
