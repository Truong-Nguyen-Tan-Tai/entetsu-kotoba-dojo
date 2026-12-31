import type { TimerSpec } from '../common/useQuestionTimer'

/** j2v: Japanese → meaning. v2j: meaning → Japanese. read: kanji → kana reading. */
export type VocabDir = 'j2v' | 'v2j' | 'read'
/** The two screens that share this game: the textbook lessons, and the "Số đếm" topic. */
export type VocabSection = 'lesson' | 'counting'
export type VocabMode = 'learn' | 'match' | 'test'
/** Question types the learner can turn on or off in "Tùy chọn" (spec 05, section 5): choose the meaning, choose the word, type the romaji. */
export type VocabQType = 'j2v' | 'v2j' | 'type'
export const VOCAB_QTYPES: VocabQType[] = ['j2v', 'v2j', 'type']
/** Words in one "Ghép cặp" round. */
export const MATCH_SIZE = 20

interface Answerable { ans?: string | number, ok?: boolean, to?: boolean, rev?: boolean, re?: boolean }
export type VocabStep =
  | { t: 'intro', ws: number[] }
  | { t: 'match', ws: number[], L: number[], R: number[], got: number[], errs: number[], to?: boolean, left?: number[] }
  | ({ t: 'choose', w: number, dir: VocabDir } & Answerable)
  | ({ t: 'type', w: number } & Answerable)
export type ChooseStep = Extract<VocabStep, { t: 'choose' }>

export interface VocabRun {
  m: 'run' | 'end', uid: number, kind: VocabMode
  /** Group being learned; null for a custom set of words. */
  les: number | null
  steps: VocabStep[], i: number
  /** First answer for each word in this run. */
  res: Record<number, boolean>
  sl: number | null, sr: number | null, wr: [number, number] | null
  pct?: number, rec?: boolean
}
export type VocabGame = { m: 'idle' } | VocabRun

const minna = useMinna()
const progress = useProgress()

// The vocabulary arrives from the API after this module loads: keep the saved lesson,
// and fall back to the first lesson once the list is known if it no longer exists.
const textbookNo = ref(+(progress.data.vbai || 1))
/** Number of the "Số đếm" topic, found by title; undefined while it is not loaded, not created or a draft. */
const countingNo = computed(() => Object.values(minna.lessons).find(l => l.kind === 'topic' && l.title === COUNTING_TITLE)?.no)
watch(() => minna.status, (s) => {
  const nos = Object.keys(minna.lessons).map(Number).filter(no => no !== countingNo.value)
  if (s === 'ready' && nos.length && !nos.includes(textbookNo.value)) textbookNo.value = Math.min(...nos)
}, { immediate: true })
/** Which screen is open. "Số đếm" has its own page and never becomes the lesson being learned. */
const section = ref<VocabSection>('lesson')
const counting = computed(() => section.value === 'counting')
/** The lesson (or topic) on screen; -1, which has no words, when "Số đếm" is not there. */
const lessonNo = computed(() => (counting.value ? countingNo.value ?? -1 : textbookNo.value))
const ids = computed(() => minna.idsOf(lessonNo.value))
const groups = computed(() => minna.lessons[lessonNo.value]?.groups ?? [])

const game = ref<VocabGame>({ m: 'idle' })
const savedTypes = (progress.data.vq ?? []).filter(t => VOCAB_QTYPES.includes(t))
const ui = reactive({
  mode: (progress.data.vmode ?? 'learn') as VocabMode,
  /** Question types that are on; never empty. */
  types: (savedTypes.length ? savedTypes : [...VOCAB_QTYPES]) as VocabQType[],
  /** A test mixes in match rounds; off, a test asks only the question types that are on. */
  testMatch: progress.data.vtm ?? true,
  /** The "Tùy chọn" dialog is open. */
  opts: false,
  /** "Số đếm": the group whose dialog is open. */
  sheet: null as number | null,
  /** Word list filter: 'all', a group index, the often-missed words, or the lesson's sentence patterns. */
  tab: 'all' as 'all' | number | 'weak' | 'patterns',
  /** Word list search text. */
  q: '',
  open: true,
  pane: 'play' as 'play' | 'board',
})
watch(() => ui.mode, (m) => { progress.data.vmode = m })
let uid = 0

/** Turns a question type on or off; the last one that is on stays on. */
function toggleType(t: VocabQType) {
  const on = ui.types.includes(t)
  if (on && ui.types.length === 1) return
  ui.types = VOCAB_QTYPES.filter(x => (x === t ? !on : ui.types.includes(x)))
  progress.data.vq = [...ui.types]
}

/** Turns the match rounds of a test on or off. */
function toggleTestMatch() {
  ui.testMatch = !ui.testMatch
  progress.data.vtm = ui.testMatch
}

const groupKey = (i: number) => lessonNo.value + '-' + i
const groupDone = (i: number) => !!progress.data.vdone[groupKey(i)]
/** Every group of a lesson has been learned. */
const lessonDone = (no: number) => {
  const gs = minna.lessons[no]?.groups ?? []
  return gs.length > 0 && gs.every((_, i) => !!progress.data.vdone[no + '-' + i])
}
const groupIds = (i: number) => ids.value.filter(id => minna.word(id).l === i)
const nextGroup = () => groups.value.findIndex((_, i) => !groupDone(i))

function scrollToPlay() {
  nextTick(() => {
    const el = document.getElementById('vplay')
    // On wide screens the pane scrolls by itself: a round starts at its top, however far down the menu was.
    if (el) el.scrollTop = 0
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  })
}

/** Choice directions that are on; "read the kanji" counts as choosing the meaning. Falls back to j2v when only typing is on. */
function chooseDirs(w: number): VocabDir[] {
  const dirs: VocabDir[] = ui.types.filter((t): t is 'j2v' | 'v2j' => t !== 'type')
  if (minna.word(w).kanji && dirs.includes('j2v')) dirs.push('read')
  return dirs.length ? dirs : [minna.word(w).kanji ? 'read' : 'j2v']
}

/** One question on a word, from the types that are on; `kind: 'type'` asks for typing when it is on and the word can be typed. */
function question(w: number, kind: 'type' | ''): VocabStep {
  const W = minna.word(w)
  const canType = W.typ && ui.types.includes('type')
  if (canType && (kind === 'type' || ui.types.length === 1)) return { t: 'type', w }
  const dirs = chooseDirs(w)
  return { t: 'choose', w, dir: dirs[(Math.random() * dirs.length) | 0]! }
}
const matchStep = (ws: number[]): VocabStep => ({ t: 'match', ws, L: shuffle(ws), R: shuffle(ws), got: [], errs: [] })

function newRun(kind: VocabMode, steps: VocabStep[], les: number | null = null): VocabRun {
  return { m: 'run', uid: ++uid, kind, les, steps, i: 0, res: {}, sl: null, sr: null, wr: null }
}

/** Called by each page that shows a lesson, before its components are created (as `useKanaPage` does for the script). */
function setSection(s: VocabSection) {
  if (section.value === s) return
  section.value = s
  // The word list's filter and search belong to the other lesson.
  ui.tab = 'all'
  ui.q = ''
}

function setLesson(no: number) {
  if (!minna.lessons[no] || no === countingNo.value) return
  textbookNo.value = no
  progress.data.vbai = no
  ui.tab = 'all'
  ui.q = ''
  toMenu()
}

/** Learns one group, or a custom set of words when `group` is null. */
function startLearn(group: number | null, words?: number[]) {
  ui.pane = 'play'
  ui.sheet = null
  const ws = words ?? (group === null ? [] : groupIds(group))
  let q: VocabStep[] = []
  // One question per word for each type that is on; a word that cannot be typed gets a choice instead.
  for (const w of ws) {
    const W = minna.word(w)
    for (const t of ui.types) {
      if (t !== 'type') q.push({ t: 'choose', w, dir: t })
      else q.push(W.typ ? { t: 'type', w } : { t: 'choose', w, dir: W.kanji ? 'read' : chooseDirs(w)[0]! })
    }
  }
  q = shuffleApart(q, s => ('w' in s ? s.w : undefined), 30)
  if (ws.length >= 5) q.splice(Math.min(q.length, ws.length), 0, matchStep(shuffle(ws).slice(0, 5)))
  const prev = ids.value.filter(i => groupDone(minna.word(i).l) && !ws.includes(i))
  for (const w of progress.sampleVocab(prev, Math.min(4, prev.length))) {
    q.push({ ...question(w, Math.random() < 0.4 ? 'type' : ''), rev: true } as VocabStep)
  }
  game.value = newRun('learn', [{ t: 'intro', ws }, ...q], group)
  ui.open = true
  scrollToPlay()
}

function startMatch() {
  ui.pane = 'play'
  const ws = progress.sampleVocab(ids.value, MATCH_SIZE)
  const steps: VocabStep[] = []
  for (let i = 0; i < ws.length; i += 5) steps.push(matchStep(ws.slice(i, i + 5)))
  game.value = newRun('match', steps)
  ui.open = false
}

function startTest() {
  ui.pane = 'play'
  const rest = shuffle(ids.value)
  const steps: VocabStep[] = []
  while (rest.length) {
    const r = Math.random()
    if (ui.testMatch && r < 0.25 && rest.length >= 5) {
      steps.push(matchStep(rest.splice(0, 5)))
      continue
    }
    steps.push(question(rest.shift()!, r < 0.5 ? 'type' : ''))
  }
  game.value = newRun('test', steps)
  ui.open = false
  scrollToPlay()
}

/** Answer options are drawn once per question and cached outside reactive state. */
const optionCache = new WeakMap<object, number[]>()
function options(st: ChooseStep) {
  const cached = optionCache.get(toRaw(st))
  if (cached) return cached
  const W = minna.word(st.w)
  const key = (i: number) => {
    const x = minna.word(i)
    return st.dir === 'j2v' ? x.vi : st.dir === 'read' ? x.kana : x.m
  }
  const pool = st.dir === 'read' ? ids.value.filter(i => minna.word(i).kanji) : ids.value
  const out: number[] = []
  const used = new Set([key(st.w)])
  for (const from of [pool.filter(i => minna.word(i).l === W.l), pool]) {
    for (const x of shuffle(from)) {
      if (out.length >= 3) break
      if (x !== st.w && !used.has(key(x))) {
        out.push(x)
        used.add(key(x))
      }
    }
  }
  const opts = shuffle([st.w, ...out])
  optionCache.set(toRaw(st), opts)
  return opts
}

function mark(g: VocabRun, w: number, ok: boolean) {
  progress.recordVocab(w, ok)
  if (!(w in g.res)) g.res[w] = ok
}

/** In learning modes a missed question comes back once at the end. */
function requeue(g: VocabRun, st: VocabStep) {
  if (g.kind === 'test' || st.t === 'intro' || st.t === 'match' || st.re) return
  g.steps.push(st.t === 'type' ? { t: 'type', w: st.w, re: true } : { t: 'choose', w: st.w, dir: st.dir, re: true })
}

function answer(v: string | number) {
  const g = game.value
  if (g.m !== 'run') return
  const st = g.steps[g.i]
  if (!st || (st.t !== 'choose' && st.t !== 'type') || st.ans !== undefined || st.to) return
  // '' is "Không biết"; it must not be read as the word with id 0.
  const ok = st.t === 'type' ? canonRomaji(String(v)) === canonRomaji(minna.word(st.w).r) : v !== '' && +v === st.w
  st.ans = st.t === 'type' || v === '' ? String(v) : +v
  st.ok = ok
  mark(g, st.w, ok)
  if (!ok) requeue(g, st)
  if (ok) {
    const i = g.i
    setTimeout(() => {
      const h = game.value
      if (h.m === 'run' && h.uid === g.uid && h.i === i) next()
    }, 650)
  }
}

function match(side: 'l' | 'r', w: number) {
  const g = game.value
  if (g.m !== 'run') return
  const st = g.steps[g.i]!
  if (st.t !== 'match' || st.to || g.wr || st.got.includes(w)) return
  if (side === 'l') g.sl = g.sl === w ? null : w
  else g.sr = g.sr === w ? null : w
  if (g.sl === null || g.sr === null) return
  const l = g.sl, r = g.sr
  g.sl = g.sr = null
  if (l === r) {
    st.got.push(l)
    if (!st.errs.includes(l)) mark(g, l, true)
    if (st.got.length === st.ws.length) {
      setTimeout(() => {
        const h = game.value
        if (h.m === 'run' && h.uid === g.uid && h.steps[h.i] === st) next()
      }, 350)
    }
  } else {
    if (!st.errs.includes(l)) {
      st.errs.push(l)
      mark(g, l, false)
    }
    g.wr = [l, r]
    setTimeout(() => { g.wr = null }, 550)
  }
}

function timeout() {
  const g = game.value
  if (g.m !== 'run') return
  const st = g.steps[g.i]!
  if (st.t === 'intro') return
  st.to = true
  g.sl = g.sr = null
  g.wr = null
  if (st.t === 'match') {
    st.left = st.ws.filter(w => !st.got.includes(w))
    for (const w of st.left) mark(g, w, false)
    st.got = [...st.ws]
  } else {
    st.ans = ''
    st.ok = false
    mark(g, st.w, false)
    requeue(g, st)
  }
}

function next() {
  const g = game.value
  if (g.m !== 'run') return
  const st = g.steps[g.i]!
  if (st.t === 'intro') {
    ui.open = false
    scrollToPlay()
  }
  else if (st.t === 'match') { if (st.got.length < st.ws.length) return }
  else if (st.ans === undefined) return
  g.i++
  if (g.i < g.steps.length) return
  g.m = 'end'
  ui.open = true
  scrollToPlay()
  if (g.kind === 'learn' && g.les !== null) progress.data.vdone[groupKey(g.les)] = true
  if (g.kind === 'test') {
    const vals = Object.values(g.res)
    const ok = vals.filter(Boolean).length
    const pct = Math.round(ok / vals.length * 100)
    g.pct = pct
    const old = progress.data.vtests[lessonNo.value]
    progress.data.vtests[lessonNo.value] = { ok, n: vals.length, best: Math.max(pct, old ? old.best : 0) }
    g.rec = !old || pct > old.best
  }
}

const wrongIds = (g: VocabRun) => Object.keys(g.res).filter(k => !g.res[+k]).map(Number)

function toMenu() {
  game.value = { m: 'idle' }
  ui.open = true
  ui.opts = false
  ui.sheet = null
}

function reveal() {
  ui.open = true
  ui.pane = 'board'
  window.scrollTo(0, 0)
}

const timerSpec = computed<TimerSpec | null>(() => {
  const g = game.value
  if (g.m !== 'run') return null
  const st = g.steps[g.i]!
  const running = st.t !== 'intro' && !st.to && (st.t === 'match' ? st.got.length < st.ws.length : st.ans === undefined)
  return { key: `v${g.uid}_${g.i}`, ms: progress.limitMs() * (st.t === 'match' ? 3 : 1), running, onExpire: timeout }
})

/** State and actions of the vocabulary section. State lives for the whole visit. */
export function useVocabGame() {
  return {
    game, ui, timerSpec,
    /** Loading state of the vocabulary; the section is usable only when 'ready'. */
    contentStatus: computed(() => minna.status),
    reloadContent: minna.load,
    lessonNo, countingNo, ids, counting,
    setSection,
    groups, groupDone, lessonDone, groupIds, nextGroup, setLesson, toggleType, toggleTestMatch,
    startLearn, startMatch, startTest, options, answer, match, next, wrongIds, toMenu, reveal,
    /** Resets the section when the learner leaves it. */
    leave: toMenu,
  }
}
