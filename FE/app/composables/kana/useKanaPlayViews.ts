import type { FillGame, LearnGame, MatchGame, TestGame, TestStep, TestStyle, WrongAnswer } from './useKanaGame'

/** A lesson: introduction, quiz with feedback, end screen. */
export function useKanaLearnView(props: { g: LearnGame }) {
  const kg = useKanaGame()
  const kana = useKana()
  const progress = useProgress()

  /** Confusable groups with at least two characters in this lesson. */
  const tips = computed(() => kana.groups.filter(gr => [...gr.c].filter(c => props.g.les.chars.includes(c)).length >= 2))
  const it = computed(() => props.g.q[props.g.qi]!)
  const options = computed(() => kg.learnOptions(props.g, it.value))
  const k2r = computed(() => it.value.dir === 'k2r')
  const wrong = computed(() => !!props.g.pick && props.g.pick !== it.value.k)
  const timedOut = computed(() => props.g.pick === TIMED_OUT)
  /** The wrong character the learner picked, explained next to the right one; null after "Không biết" or a timeout. */
  const picked = computed(() => (wrong.value && !timedOut.value && props.g.pick !== GAVE_UP ? kana.item(props.g.pick!) : null))
  const next = computed(() => kg.nextLesson())
  const progressCount = computed(() => `${Math.min(props.g.qi + 1, props.g.q.length)}/${props.g.q.length}`)
  const progressLabel = computed(() => `Luyện tập ${progressCount.value}`)
  const started = computed(() => props.g.qi > 0 || !!props.g.pick)
  const timerKey = computed(() => `l${props.g.uid}_${props.g.qi}`)
  const cardState = computed(() => (props.g.pick ? (wrong.value ? 'bad' : 'ok') : ''))
  const optionLabel = (v: string) => (k2r.value ? kana.item(v).r : v)
  const split = (s: string) => s.split('').join(' / ')
  /** Characters asked in the round (new ones and reviewed ones); `g.miss` holds those answered wrong at least once. */
  const asked = computed(() => new Set(props.g.q.map(x => x.k)).size)
  const missed = computed(() => props.g.miss.size)
  return {
    kana, tips, it, options, k2r, wrong, timedOut, picked, next, progressLabel, progressCount, started, timerKey, cardState, optionLabel, split, asked,
    resultTitle: computed(() => (missed.value && missed.value >= asked.value ? 'Chưa ổn rồi…' : 'Xong bài!')),
    resultLine: computed(() => (!missed.value
      ? 'Không sai câu nào.'
      : missed.value >= asked.value
        ? `Sai cả ${asked.value} chữ. Học lại từ đầu nhé.`
        : `Sai ${missed.value} / ${asked.value} chữ. Ôn lại ${missed.value} chữ này nhé.`)),
    limitMs: progress.limitMs,
    pick: kg.learnPick, giveUp: () => kg.learnPick(GAVE_UP), advance: kg.learnNext, learnById: kg.learnById, toMenu: kg.toMenu,
  }
}

/** A fill round: one answer box per character. */
export function useKanaFillView(props: { g: FillGame }) {
  const kg = useKanaGame()
  const kana = useKana()
  const progress = useProgress()
  const filled = computed(() => props.g.items.filter(i => i.v.trim()).length)
  const timerLabel = computed(() => (progress.data.tlim ? `${progress.data.tlim} giây × ${props.g.items.length} chữ. Hết giờ sẽ tự chấm điểm.` : ''))
  const cellState = (good?: boolean) => (props.g.done ? (good ? 'ok' : 'bad') : '')

  /** Enter moves to the next box; on the last box it grades the round. */
  function onEnter(i: number) {
    const n = document.querySelector<HTMLInputElement>(`.fi[data-i="${i + 1}"]`)
    if (n) n.focus()
    else kg.grade()
  }
  return { kana, filled, timerLabel, cellState, onEnter, limitMs: progress.limitMs, grade: kg.grade, reveal: kg.reveal, toMenu: kg.toMenu }
}

/** A match round: batches of 5 pairs. */
export function useKanaMatchView(props: { g: MatchGame }) {
  const kg = useKanaGame()
  const kana = useKana()
  const progress = useProgress()
  const count = computed(() => `${Math.min(props.g.b + 1, props.g.bs.length)}/${props.g.bs.length}`)
  const started = computed(() => props.g.b > 0 || props.g.got.length > 0 || props.g.errs.size > 0)
  return { kana, count, started, limitMs: progress.limitMs, matchClick: kg.matchClick, reveal: kg.reveal, toMenu: kg.toMenu }
}

/** Score header after a fill or match round. */
export function useKanaRoundResult(props: { g: FillGame | MatchGame }) {
  const total = computed(() => (props.g.m === 'fill' ? props.g.items.length : props.g.bs.flat().length))
  const bad = computed(() => props.g.wrong.length)
  const title = computed(() => (props.g.rec ? 'Kỷ lục mới!' : bad.value ? 'Xong lượt này' : 'Hoàn hảo!'))
  const autoGraded = computed(() => props.g.m === 'fill' && props.g.to)
  const timedOutPairs = computed(() => (props.g.m === 'match' ? props.g.toN : 0))
  return { total, bad, title, autoGraded, timedOutPairs }
}

/** After a fill or match round: what was missed, how to tell it apart, what to do next. */
export function useKanaRoundEnd(props: { g: FillGame | MatchGame }) {
  const kg = useKanaGame()
  const kana = useKana()

  function help(w: WrongAnswer) {
    const x = kana.item(w.k)
    if (!w.conf) return { conf: null, text: x.m }
    const c = kana.item(w.conf)
    const group = kana.groups.find(g => g.c.includes(w.k) && g.c.includes(w.conf!))
    const pair = x.base === w.conf || c.base === w.k
      ? (x.set === 'han' || c.set === 'han' ? 'Chú ý vòng tròn ゜ và hai chấm ゛.' : 'Chú ý dấu ゛: có dấu là âm đục.')
      : ''
    return { conf: c, text: group ? group.t : pair || x.m }
  }
  const verb = computed(() => (props.g.m === 'fill' ? 'gõ' : 'ghép với'))
  return {
    kana, help, verb,
    retry: () => kg.startRound(props.g.wrong.map(w => w.k)),
    newRound: () => (props.g.full ? kg.fullRound() : kg.newRound()),
    newRoundLabel: computed(() => (props.g.full ? 'Luyện lại cả bảng' : 'Lượt mới')),
    toMenu: kg.toMenu,
  }
}

/** One test question: match, type or choose. */
export function useKanaTestView(props: { g: TestGame }) {
  const kg = useKanaGame()
  const kana = useKana()
  const progress = useProgress()

  const st = computed(() => props.g.steps[props.g.i]!)
  const doneN = computed(() => Object.keys(props.g.res).length)
  const timerMs = computed(() => progress.limitMs() * (st.value.t === 'match' ? 3 : 1))
  const prompt = computed(() => {
    const s = st.value
    return s.t === 'type' ? 'Gõ cách đọc của chữ này' : s.t === 'choose' && s.dir === 'k2r' ? 'Chữ này đọc là gì?' : 'Chọn chữ đọc là:'
  })
  const cardState = computed(() => {
    const s = st.value
    return s.t !== 'match' && s.ans !== undefined ? (s.ok ? 'ok' : 'bad') : ''
  })
  /** The wrong character the learner picked, explained next to the right one; null after "Không biết", a timeout or typing. */
  const picked = computed(() => {
    const s = st.value
    return s.t === 'choose' && s.ans && !s.ok ? kana.item(s.ans) : null
  })
  const timedOutPairs = computed(() => {
    const s = st.value
    return s.t === 'match' && s.left ? s.left.map(k => k + ' = ' + kana.item(k).r).join(' · ') : ''
  })
  const options = (s: Extract<TestStep, { t: 'choose' }>) => kg.testOptions(s)
  const optionLabel = (v: string) => (st.value.t === 'choose' && st.value.dir === 'k2r' ? kana.item(v).r : v)

  const typed = ref('')
  watch(() => props.g.i, () => { typed.value = '' })
  function submit() {
    if (normRomaji(typed.value)) kg.testAnswer(typed.value)
  }
  return {
    kana, st, doneN, timerMs, prompt, cardState, picked, timedOutPairs, options, optionLabel, typed, submit,
    styles: TEST_STYLE_LABELS,
    answer: kg.testAnswer, match: kg.testMatch, next: kg.testNext, toMenu: kg.toMenu,
  }
}

/** Result of a kana test, with breakdowns by question style and by set. */
export function useKanaTestResult(props: { g: TestGame }) {
  const kg = useKanaGame()
  const kana = useKana()
  const progress = useProgress()

  const keys = computed(() => Object.keys(props.g.res))
  const pct = computed(() => Math.round(props.g.score / props.g.n * 100))
  const grade = computed(() => (pct.value >= 95 ? 'Xuất sắc' : pct.value >= 80 ? 'Tốt' : pct.value >= 60 ? 'Khá' : 'Cần ôn thêm'))
  /** 80% or more passes: the stamp says ごうかく. */
  const stamp = computed(() => (pct.value >= 80 ? 'goukaku' as const : undefined))
  const best = computed(() => progress.kanaRecords(kana.script).test?.best ?? 0)
  const timedOut = computed(() => keys.value.filter(k => props.g.res[k]!.to).length)
  const wrong = computed(() => kg.testWrong(props.g))

  function row(label: string, ks: string[]) {
    const ok = ks.filter(k => props.g.res[k]!.ok).length
    return { label, ok, n: ks.length, width: ks.length ? ok / ks.length * 100 + '%' : '0%' }
  }
  const tables = computed(() => [
    {
      title: 'Theo kiểu câu hỏi',
      rows: (Object.keys(TEST_STYLE_LABELS) as TestStyle[]).map(s => row(TEST_STYLE_LABELS[s], keys.value.filter(k => props.g.res[k]!.style === s))),
    },
    {
      title: 'Theo loại chữ',
      rows: Object.entries(kana.setInfo).map(([s, [l]]) => row(l, keys.value.filter(k => kana.item(k).set === s))),
    },
  ].map(t => ({ ...t, rows: t.rows.filter(r => r.n) })))
  const wrongItems = computed(() => wrong.value.map(k => {
    const r = props.g.res[k]!
    return { k, reading: kana.item(k).r, answer: r.v, style: TEST_STYLE_LABELS[r.style], to: !!r.to, tip: kana.item(k).m }
  }))
  return {
    pct, stamp, grade, best, timedOut, wrong, tables, wrongItems,
    relearn: () => kg.learnCustom(wrong.value), retest: kg.startTest, toMenu: kg.toMenu,
  }
}
