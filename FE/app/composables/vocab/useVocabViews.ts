import type { VocabDir, VocabMode, VocabQType, VocabRun, VocabSection } from './useVocabGame'
import { MATCH_SIZE, VOCAB_QTYPES } from './useVocabGame'

/**
 * Wiring of the /ja/vocab and /ja/counting pages: drives the shared timer, handles the keyboard
 * (1–4 picks an option, Enter continues) and resets the section when the
 * learner leaves it. Call once, from the page.
 */
export function useVocabPage(section: VocabSection) {
  const vg = useVocabGame()
  vg.setSection(section)
  const progress = useProgress()
  const timer = useQuestionTimer()

  progress.data.sec = 'vocab'
  // The home screen opens this page on a given mode (?mode=learn | test) or lesson (?lesson=3).
  const { mode, lesson } = useRoute().query
  if (section === 'lesson' && lesson && +lesson !== vg.lessonNo.value) vg.setLesson(+lesson)
  if (mode === 'learn' || mode === 'match' || mode === 'test') vg.ui.mode = mode
  watch(vg.timerSpec, spec => timer.apply(spec), { immediate: true })

  function onKey(e: KeyboardEvent) {
    if (vg.ui.opts) {
      if (e.key === 'Escape') vg.ui.opts = false
      return
    }
    if (vg.ui.sheet !== null) {
      if (e.key === 'Escape') vg.ui.sheet = null
      return
    }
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
    /** The menu of "Số đếm": one page of picture cards, without the word list beside it. */
    countingMenu: computed(() => vg.game.value.m === 'idle' && vg.counting.value && vg.countingNo.value !== undefined),
    /** "Số đếm" is not created yet, or still a draft. */
    missing: computed(() => vg.contentStatus.value === 'ready' && vg.counting.value && vg.countingNo.value === undefined),
    /** A round is in progress: the practice pane gets the wider column (main[data-run] in main.css). */
    running: computed(() => vg.game.value.m === 'run'),
    /** On the menu the left column is two bare cards (lesson, groups); a round or its result sits in a box. */
    playClass: computed(() => (vg.game.value.m === 'idle' ? 'vleft' : 'box')),
    /**
     * The back button: during a round (or on its result) it returns to the menu of lessons,
     * modes and groups; only from that menu does it leave for the home screen.
     */
    backLabel: computed(() => (vg.game.value.m === 'idle' ? 'Trang chủ' : vg.counting.value ? 'Số đếm' : 'Chọn bài')),
    back: computed(() => (vg.game.value.m === 'idle' ? undefined : vg.toMenu)),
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

const MODE_NAME: Record<VocabMode, string> = { learn: 'Học theo nhóm', match: 'Ghép cặp', test: 'Kiểm tra' }
const QTYPE_NAME: Record<VocabQType, string> = { j2v: 'Chọn nghĩa', v2j: 'Chọn từ', type: 'Gõ romaji' }

/**
 * What the lesson card's main button does in the chosen mode (spec 05, section 5): learn the next
 * group, or the whole lesson's match or test round. Shared by the card and the "Tùy chọn" dialog.
 */
function useVocabStart() {
  const vg = useVocabGame()
  const next = computed(() => vg.nextGroup())
  const allDone = computed(() => vg.ui.mode === 'learn' && vg.groups.value.length > 0 && next.value < 0)
  const label = computed(() => {
    if (vg.ui.mode === 'match') return 'Bắt đầu ghép cặp'
    if (vg.ui.mode === 'test' || allDone.value) return 'Kiểm tra cả bài'
    const verb = vg.groups.value.some((_, i) => vg.groupDone(i)) ? 'Học tiếp' : 'Bắt đầu học'
    return `${verb}: Nhóm ${next.value + 1} · ${vg.groups.value[next.value] ?? ''}`
  })
  /** How many words the round has: `5 từ`. */
  const count = computed(() => {
    const n = vg.ui.mode === 'match'
      ? Math.min(MATCH_SIZE, vg.ids.value.length)
      : vg.ui.mode === 'test' || allDone.value ? vg.ids.value.length : vg.groupIds(next.value).length
    return `${n} từ`
  })
  function start() {
    vg.ui.opts = false
    if (vg.ui.mode === 'match') vg.startMatch()
    else if (vg.ui.mode === 'test' || allDone.value) vg.startTest()
    else vg.startLearn(next.value)
  }
  return { allDone, label, count, start, disabled: computed(() => !vg.ids.value.length) }
}

/** Menu of the vocab section: the lesson card (lesson, progress, main button) and the lesson's groups. */
export function useVocabIdle() {
  const vg = useVocabGame()
  const minna = useMinna()
  const progress = useProgress()
  const start = useVocabStart()

  const lessons = computed(() => Object.values(minna.lessons).filter(l => l.no !== vg.countingNo.value).map(l => ({ value: l.no, label: minna.lessonLabel(l.no) })))
  const lesson = computed({ get: () => vg.lessonNo.value, set: vg.setLesson })
  const isTopic = computed(() => minna.lessons[vg.lessonNo.value]?.kind === 'topic')
  const weak = computed(() => vg.ids.value.filter(progress.vocabWeak))
  const doneCount = computed(() => vg.groups.value.filter((_, i) => vg.groupDone(i)).length)
  const next = computed(() => vg.nextGroup())
  const last = computed(() => progress.data.vtests[vg.lessonNo.value])
  const tlim = computed(() => progress.data.tlim || 0)
  const groups = computed(() => vg.groups.value.map((name, i) => {
    const done = vg.groupDone(i)
    const isNext = next.value === i
    return {
      index: i, name, count: `${vg.groupIds(i).length} từ`,
      status: done ? 'done' : isNext ? 'next' : '',
      tag: done ? 'Đã học' : isNext ? 'Tiếp theo' : '',
    }
  }))
  const summary = computed(() => {
    const m = vg.ui.mode
    const parts = [MODE_NAME[m]]
    if (m !== 'match') parts.push(`${vg.ui.types.length + (m === 'test' && vg.ui.testMatch ? 1 : 0)} dạng câu hỏi`)
    if (m === 'match') parts.push(`${Math.min(MATCH_SIZE, vg.ids.value.length)} từ`)
    if (tlim.value) parts.push(`${tlim.value} giây/câu`)
    return parts.join(' · ')
  })
  return {
    lessons, lesson, weak, last, groups, summary,
    /** Small heading over the lesson picker. */
    eyebrow: computed(() => (isTopic.value ? 'Chủ đề' : 'Minna no Nihongo · Bản 2')),
    /** `1 / 6 nhóm`, with the bar's width. */
    groupProgress: computed(() => `${doneCount.value} / ${vg.groups.value.length} nhóm`),
    groupWidth: computed(() => `${vg.groups.value.length ? Math.round(doneCount.value / vg.groups.value.length * 100) : 0}%`),
    topicNote: computed(() => (isTopic.value ? 'Mục có ⚠ đọc đặc biệt.' : '')),
    startLabel: start.label, startCount: start.count, start: start.start, startDisabled: start.disabled,
    allDone: start.allDone,
    startLearn: vg.startLearn,
    reviewWeak: () => vg.startLearn(null, progress.sampleVocab(weak.value, 10)),
    openOptions: () => { vg.ui.opts = true },
  }
}

/** The "Tùy chọn" dialog: study mode and question types (spec 05, section 5). */
export function useVocabOptions() {
  const vg = useVocabGame()
  const start = useVocabStart()
  const modes = computed<{ value: VocabMode, title: string, desc: string }[]>(() => [
    { value: 'learn', title: MODE_NAME.learn, desc: 'Giới thiệu từ mới của một nhóm rồi luyện.' },
    { value: 'match', title: MODE_NAME.match, desc: `Ghép từ với nghĩa, 5 cặp mỗi lượt, ${MATCH_SIZE} từ.` },
    { value: 'test', title: MODE_NAME.test, desc: `Toàn bộ ${vg.ids.value.length} từ của bài, mỗi từ 1 lần.` },
  ])
  const types = computed(() => VOCAB_QTYPES.map(t => {
    const on = vg.ui.types.includes(t)
    return { value: t, label: QTYPE_NAME[t], on, locked: on && vg.ui.types.length === 1 }
  }))
  const isTest = computed(() => vg.ui.mode === 'test')
  return {
    ui: vg.ui, modes, types,
    onCount: computed(() => `Đang bật ${vg.ui.types.length + (isTest.value && vg.ui.testMatch ? 1 : 0)} dạng`),
    /** Ghép cặp has no question types: the list is shown but greyed out. */
    typesOff: computed(() => vg.ui.mode === 'match'),
    /** In a test, match rounds can be turned off too (a beginner can keep only "Chọn từ"). */
    isTest,
    toggle: vg.toggleType,
    toggleTestMatch: vg.toggleTestMatch,
    close: () => { vg.ui.opts = false },
    startText: computed(() => `Bắt đầu · ${start.count.value}`),
    start: start.start,
    startDisabled: start.disabled,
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
  const count = computed(() => `${Math.min(props.g.i + 1, total.value)}/${total.value}`)
  const started = computed(() => Object.keys(props.g.res).length > 0)
  const title = computed(() => {
    const g = props.g
    const name = g.kind === 'learn'
      ? (g.les !== null ? `${minna.lessonName(vg.lessonNo.value)} · Nhóm ${g.les + 1}: ${vg.groups.value[g.les]}` : 'Tự chọn')
      : g.kind === 'match' ? 'Ghép cặp' : 'Kiểm tra từ vựng'
    return `${name} · ${count.value}`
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

  /** The wrong option the learner picked, explained next to the right answer; null after "Không biết", a timeout or typing. */
  const picked = computed(() => {
    const s = st.value
    return s.t === 'choose' && !s.ok && typeof s.ans === 'number' ? minna.word(s.ans) : null
  })

  const typed = ref('')
  watch(() => props.g.i, () => { typed.value = '' })
  function submit() {
    if (canonRomaji(typed.value)) vg.answer(typed.value)
  }
  return {
    st, total, title, count, started, timerMs, prompt, cardState, picked, typed, submit,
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
  /** Groups done in the lesson, shown after learning one of them. */
  const lesson = computed(() => (props.g.kind !== 'learn' || props.g.les === null
    ? null
    : {
        name: minna.lessonLabel(vg.lessonNo.value),
        done: vg.groups.value.filter((_, i) => vg.groupDone(i)).length,
        total: vg.groups.value.length,
      }))
  const title = computed(() => {
    if (props.g.kind === 'test') return (props.g.rec ? 'Kết quả tốt nhất! ' : '') + pct.value + '%'
    if (props.g.kind === 'match') return 'Xong lượt ghép'
    return props.g.les !== null ? `Xong nhóm ${props.g.les + 1}!` : 'Xong bài!'
  })
  return {
    ok, pct, wrong, next, best, title, lesson,
    /** Words answered in the run (the result's colour compares the wrong ones to these). */
    answered: computed(() => answers.value.length),
    /** A test of 80% or more stamps ごうかく. */
    stamp: computed(() => (props.g.kind === 'test' && pct.value >= 80 ? 'goukaku' as const : undefined)),
    word: minna.word,
    /** The next group's name and size: `Quốc gia (10 từ)`. */
    nextName: computed(() => (next.value < 0 ? '' : `${vg.groups.value[next.value]} (${vg.groupIds(next.value).length} từ)`)),
    startLearn: vg.startLearn, startTest: vg.startTest, startMatch: vg.startMatch, toMenu: vg.toMenu,
  }
}

/** Lower case, without Vietnamese tone marks or long-vowel marks, for searching. */
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')

/**
 * Word list of the chosen lesson (spec 05, section 5): search and filter chips (all, each group, the
 * often-missed words, sentence patterns); the rows scroll in their own box. Covered during practice and locked during a test.
 */
export function useVocabBoard() {
  const vg = useVocabGame()
  const { game, ui } = vg
  const minna = useMinna()
  const progress = useProgress()

  const inRun = computed(() => game.value.m === 'run' && game.value.steps[game.value.i]!.t !== 'intro')
  const hide = computed(() => inRun.value && !ui.open)
  const locked = computed(() => game.value.m === 'run' && game.value.kind === 'test')
  const patterns = computed(() => minna.lessons[vg.lessonNo.value]?.patterns ?? [])
  const weak = computed(() => vg.ids.value.filter(progress.vocabWeak))
  const lessonTitle = computed(() => `${minna.lessonLabel(vg.lessonNo.value)} · ${vg.ids.value.length} từ`)
  // A filter that no longer exists (the last often-missed word was learned, another lesson) falls back to all.
  watch([() => weak.value.length, () => patterns.value.length, () => vg.groups.value.length], () => {
    if ((ui.tab === 'weak' && !weak.value.length) || (ui.tab === 'patterns' && !patterns.value.length)
      || (typeof ui.tab === 'number' && ui.tab >= vg.groups.value.length)) ui.tab = 'all'
  })
  const tabs = computed(() => [
    { value: 'all' as const, label: 'Tất cả', n: vg.ids.value.length, cls: '' },
    // "Số đếm" has too many groups for chips: the search box finds a word there.
    ...(vg.counting.value ? [] : vg.groups.value).map((name, i) => ({ value: i, label: `${i + 1}. ${name}`, n: vg.groupIds(i).length, cls: '' })),
    ...(weak.value.length ? [{ value: 'weak' as const, label: 'Hay sai', n: weak.value.length, cls: 'bad' }] : []),
    ...(patterns.value.length ? [{ value: 'patterns' as const, label: 'Mẫu câu', n: patterns.value.length, cls: '' }] : []),
  ].map(t => ({ ...t, on: ui.tab === t.value })))

  const filtered = computed(() => {
    const base = ui.tab === 'patterns' ? []
      : ui.tab === 'all' ? vg.ids.value
        : ui.tab === 'weak' ? weak.value
          : vg.ids.value.filter(i => minna.word(i).l === ui.tab)
    const q = fold(ui.q.trim())
    if (!q) return base
    return base.filter((id) => {
      const w = minna.word(id)
      return fold(w.vi).includes(q) || fold(w.r).includes(q) || w.kana.includes(ui.q.trim()) || w.base.includes(ui.q.trim())
    })
  })
  const rows = computed(() => filtered.value.map((id) => {
    const count = progress.vocabCount(id)
    const wrongs = progress.vocabStat(id).w
    return {
      id, word: minna.word(id),
      count, level: `${Math.min(count, GOAL)}/${GOAL}`,
      wrongs: wrongs ? `Sai ${wrongs > 99 ? '99+' : wrongs}` : '',
      flags: { full: count >= GOAL, weak: progress.vocabWeak(id) },
    }
  }))
  return {
    ui, hide, locked, lessonTitle, tabs, rows,
    /** The "Mẫu câu" filter (spec 07, 7c): read only. */
    showPatterns: computed(() => ui.tab === 'patterns'),
    patterns,
    /** Nothing matches the search or the filter. */
    empty: computed(() => ui.tab !== 'patterns' && !filtered.value.length),
    setTab: (t: typeof ui.tab) => { ui.tab = t },
    canHide: computed(() => inRun.value && ui.open && !locked.value),
    reveal: vg.reveal,
  }
}
