import type { VocabDir, VocabMode, VocabRun } from './useVocabGame'

/**
 * Wiring of the /ja/vocab page: drives the shared timer, handles the keyboard
 * (1–4 picks an option, Enter continues) and resets the section when the
 * learner leaves it. Call once, from the page.
 */
export function useVocabPage() {
  const vg = useVocabGame()
  const progress = useProgress()
  const timer = useQuestionTimer()

  progress.data.sec = 'vocab'
  // The home tiles open this page on a given mode (?mode=learn | test).
  const mode = useRoute().query.mode
  if (mode === 'learn' || mode === 'match' || mode === 'test') vg.ui.mode = mode
  watch(vg.timerSpec, spec => timer.apply(spec), { immediate: true })

  function onKey(e: KeyboardEvent) {
    const g = vg.game.value
    if (g.m !== 'run') return
    const st = g.steps[g.i]!
    const id = (e.target as HTMLElement | null)?.id
    if (st.t === 'choose' && st.ans === undefined && !st.to && /^[1-4]$/.test(e.key)) return vg.answer(vg.options(st)[+e.key - 1]!)
    const answered = st.t === 'intro' || ('to' in st && st.to) || ((st.t === 'choose' || st.t === 'type') && st.ans !== undefined)
    if (e.key === 'Enter' && id !== 'lgo' && id !== 'vinp' && answered) {
      e.preventDefault()
      vg.next()
    }
  }

  onMounted(() => document.addEventListener('keydown', onKey))
  onBeforeUnmount(() => {
    document.removeEventListener('keydown', onKey)
    vg.leave()
    timer.reset()
  })

  return {
    game: vg.game,
    ui: vg.ui,
    /** The vocabulary comes from the API; until it has arrived the page shows a loading or error box. */
    ready: computed(() => vg.contentStatus.value === 'ready'),
    failed: computed(() => vg.contentStatus.value === 'error'),
    retry: () => { void vg.reloadContent() },
    /** A round is in progress: the practice pane gets the wider column (main[data-run] in main.css). */
    running: computed(() => vg.game.value.m === 'run'),
  }
}

/** Header chips of the vocab section. */
export function useVocabStats() {
  const { ids } = useVocabGame()
  const progress = useProgress()
  const total = computed(() => ids.value.length)
  const done = computed(() => ids.value.filter(i => progress.vocabCount(i) >= GOAL).length)
  const weak = computed(() => ids.value.filter(progress.vocabWeak).length)
  return { total, done, weak }
}

/** Start screen of the vocab section: lesson picker, modes, groups. */
export function useVocabIdle() {
  const vg = useVocabGame()
  const minna = useMinna()
  const progress = useProgress()

  const modes = computed<{ value: VocabMode, title: string, desc: string }[]>(() => [
    { value: 'learn', title: 'Học theo nhóm', desc: 'Giới thiệu từ mới rồi luyện chọn nghĩa, chọn từ, gõ romaji.' },
    { value: 'match', title: 'Ghép cặp', desc: 'Ghép từ với nghĩa, 5 cặp mỗi lượt, 20 từ.' },
    { value: 'test', title: 'Kiểm tra', desc: `Toàn bộ ${vg.ids.value.length} từ, mỗi từ 1 lần, trộn 3 kiểu câu hỏi.` },
  ])
  const lessons = computed(() => Object.values(minna.lessons).map(l => ({ value: l.no, label: minna.lessonLabel(l.no) })))
  const lesson = computed({ get: () => vg.lessonNo.value, set: vg.setLesson })
  const weak = computed(() => vg.ids.value.filter(progress.vocabWeak))
  const doneCount = computed(() => vg.groups.value.filter((_, i) => vg.groupDone(i)).length)
  const next = computed(() => vg.nextGroup())
  const last = computed(() => progress.data.vtests[vg.lessonNo.value])
  const tlim = computed(() => progress.data.tlim || 0)
  const groups = computed(() => vg.groups.value.map((name, i) => {
    const done = vg.groupDone(i)
    const isNext = next.value === i
    return { index: i, name, status: done ? 'done' : isNext ? 'next' : '', note: done ? 'Đã học' : isNext ? 'Nhóm tiếp theo' : vg.groupIds(i).length + ' từ' }
  }))
  return {
    ui: vg.ui, modes, lessons, lesson, lessonNo: vg.lessonNo,
    /** `Bài 3: 40 từ và mẫu câu (giáo trình bản 2).`, or `Số đếm: 50 mục.` */
    intro: computed(() => (minna.lessons[vg.lessonNo.value]?.kind === 'topic'
      ? `${minna.lessonName(vg.lessonNo.value)}: ${vg.ids.value.length} mục. Mục có ⚠ đọc đặc biệt.`
      : `Bài ${vg.lessonNo.value}: ${vg.ids.value.length} từ và mẫu câu (giáo trình bản 2).`)), ids: vg.ids, weak, doneCount, next, last, tlim, groups,
    nextName: computed(() => vg.groups.value[next.value]),
    startLearn: vg.startLearn,
    startMatch: vg.startMatch,
    startTest: vg.startTest,
    reviewWeak: () => vg.startLearn(null, progress.sampleVocab(weak.value, 10)),
  }
}

const KIND = { choose: 'Chọn đáp án', type: 'Điền âm', match: 'Ghép cặp' } as const
const PROMPT: Record<VocabDir, string> = { j2v: 'Từ này nghĩa là gì?', v2j: 'Chọn từ tiếng Nhật có nghĩa:', read: 'Chữ Hán này đọc là gì?' }

/** One step of a vocab run: intro, match, choose or type. */
export function useVocabStepView(props: { g: VocabRun }) {
  const vg = useVocabGame()
  const minna = useMinna()
  const progress = useProgress()

  const st = computed(() => props.g.steps[props.g.i]!)
  const total = computed(() => props.g.steps.length)
  const title = computed(() => {
    const g = props.g
    const name = g.kind === 'learn'
      ? (g.les !== null ? `${minna.lessonName(vg.lessonNo.value)} · Nhóm ${g.les + 1}: ${vg.groups.value[g.les]}` : 'Tự chọn')
      : g.kind === 'match' ? 'Ghép cặp' : 'Kiểm tra từ vựng'
    return `${name} · ${Math.min(g.i + 1, total.value)}/${total.value}`
  })
  const timerMs = computed(() => progress.limitMs() * (st.value.t === 'match' ? 3 : 1))
  const prompt = computed(() => {
    const s = st.value
    return s.t === 'type' ? 'Gõ cách đọc (romaji) của từ này' : s.t === 'choose' ? PROMPT[s.dir] : ''
  })
  const cardState = computed(() => {
    const s = st.value
    return (s.t === 'choose' || s.t === 'type') && s.ans !== undefined ? (s.ok ? 'ok' : 'bad') : ''
  })

  const typed = ref('')
  watch(() => props.g.i, () => { typed.value = '' })
  function submit() {
    if (canonRomaji(typed.value)) vg.answer(typed.value)
  }
  return {
    st, total, title, timerMs, prompt, cardState, typed, submit,
    kinds: KIND,
    word: minna.word,
    options: vg.options,
    answer: vg.answer, match: vg.match, next: vg.next, toMenu: vg.toMenu,
  }
}

/** End screen of a vocab run. */
export function useVocabEnd(props: { g: VocabRun }) {
  const vg = useVocabGame()
  const minna = useMinna()
  const progress = useProgress()

  const answers = computed(() => Object.values(props.g.res))
  const ok = computed(() => answers.value.filter(Boolean).length)
  const pct = computed(() => (answers.value.length ? Math.round(ok.value / answers.value.length * 100) : 100))
  const wrong = computed(() => vg.wrongIds(props.g))
  const next = computed(() => (props.g.kind === 'learn' && props.g.les !== null ? vg.nextGroup() : -1))
  const best = computed(() => progress.data.vtests[vg.lessonNo.value])
  const title = computed(() => {
    if (props.g.kind === 'test') return (props.g.rec ? 'Kết quả tốt nhất! ' : '') + pct.value + '%'
    return props.g.kind === 'match' ? 'Xong lượt ghép' : 'Xong bài!'
  })
  return {
    ok, pct, wrong, next, best, title,
    word: minna.word,
    nextName: computed(() => vg.groups.value[next.value]),
    startLearn: vg.startLearn, startTest: vg.startTest, startMatch: vg.startMatch, toMenu: vg.toMenu,
  }
}

/** Word list of the chosen lesson, by group; covered during practice and locked during a test. */
export function useVocabBoard() {
  const vg = useVocabGame()
  const { game, ui } = vg
  const minna = useMinna()
  const progress = useProgress()

  const inRun = computed(() => game.value.m === 'run' && game.value.steps[game.value.i]!.t !== 'intro')
  const hide = computed(() => inRun.value && !ui.open)
  const locked = computed(() => game.value.m === 'run' && game.value.kind === 'test')
  const done50 = computed(() => vg.ids.value.filter(i => progress.vocabCount(i) >= GOAL).length)
  const lessonTitle = computed(() => minna.lessonLabel(vg.lessonNo.value))
  const patterns = computed(() => minna.lessons[vg.lessonNo.value]?.patterns ?? [])
  const tabs = computed(() => [
    { value: 'all' as const, label: 'Tất cả' },
    ...vg.groups.value.map((n, i) => ({ value: i, label: `${i + 1}. ${n}` })),
    ...(patterns.value.length ? [{ value: 'patterns' as const, label: `Mẫu câu (${patterns.value.length})` }] : []),
  ])
  const rows = computed(() => (ui.tab === 'patterns' ? [] : ui.tab === 'all' ? vg.ids.value : vg.ids.value.filter(i => minna.word(i).l === ui.tab)).map(id => {
    const count = progress.vocabCount(id)
    const wrongs = progress.vocabStat(id).w
    return {
      id, word: minna.word(id), count,
      wrongs: wrongs > 99 ? '99+' : wrongs ? String(wrongs) : '',
      flags: { full: count >= GOAL, weak: progress.vocabWeak(id) },
    }
  }))
  return {
    ui, hide, locked, done50, lessonTitle, tabs, rows,
    /** The "Mẫu câu" tab (spec 07, 7c): read only. */
    showPatterns: computed(() => ui.tab === 'patterns'),
    patterns,
    total: computed(() => vg.ids.value.length),
    canHide: computed(() => inRun.value && ui.open && !locked.value),
    reveal: vg.reveal,
  }
}
