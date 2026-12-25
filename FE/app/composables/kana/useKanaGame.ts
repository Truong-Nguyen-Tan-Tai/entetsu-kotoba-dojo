import type { KanaLesson, KanaScript, KanaSet } from '~/data/types'
import type { TimerSpec } from '../common/useQuestionTimer'

export type KanaMode = 'learn' | 'fill' | 'match' | 'test'
/** k2r: show the character, pick its reading. r2k: show the reading, pick the character. */
export type Direction = 'k2r' | 'r2k'
export type TestStyle = 'match' | 'type' | 'choose'

/** Labels of the test question styles. */
export const TEST_STYLE_LABELS: Record<TestStyle, string> = { match: 'Ghép cặp', type: 'Điền âm', choose: 'Chọn đáp án' }

/** A pick of '__to' means the question timed out. */
export const TIMED_OUT = '__to'
/** The `pick` of a lesson question answered with "Không biết": counted as wrong. */
export const GAVE_UP = '__no'

export interface LearnQuestion { k: string, dir: Direction, rev?: boolean, again?: boolean }
export interface LearnGame {
  m: 'learn', uid: number, les: KanaLesson, ph: 'intro' | 'quiz' | 'end'
  q: LearnQuestion[], qi: number, pick: string | null, miss: Set<string>
}

/** A mistake shown after a round: what was answered and what it was confused with. */
export interface WrongAnswer { k: string, v: string, conf: string | null }

/** full: the round covers every character of the chosen sets, not a sample. */
interface RoundBase { uid: number, done: boolean, peek: boolean, score: number, wrong: WrongAnswer[], rec: boolean, list: string[], full: boolean }
export interface FillItem { k: string, hint: boolean, v: string, good?: boolean }
export interface FillGame extends RoundBase { m: 'fill', items: FillItem[], to: boolean }
export interface MatchGame extends RoundBase {
  m: 'match', bs: string[][], b: number, got: string[], L: string[], R: string[]
  sl: string | null, sr: string | null, wr: [string, string] | null
  errs: Set<string>, conf: Record<string, string>, toN: number, toMsg: string
}

export type TestStep =
  | { t: 'match', chars: string[], L: string[], R: string[], got: string[], errs: string[], timeout?: boolean, left?: string[] }
  | { t: 'type', k: string, ans?: string, ok?: boolean, timeout?: boolean }
  | { t: 'choose', k: string, dir: Direction, ans?: string, ok?: boolean, timeout?: boolean }
export interface TestResult { ok: boolean, style: TestStyle, v?: string, to?: boolean }
export interface TestGame {
  m: 'test', uid: number, steps: TestStep[], i: number, n: number, res: Record<string, TestResult>
  done: boolean, score: number, rec: boolean
  sl: string | null, sr: string | null, wr: [string, string] | null
}

export type KanaGame = { m: 'idle' } | LearnGame | FillGame | MatchGame | TestGame

const kana = useKana()
const progress = useProgress()

const game = ref<KanaGame>({ m: 'idle' })
const ui = reactive({
  mode: (Object.keys(progress.data.done).length || Object.keys(progress.data.s).length ? 'fill' : 'learn') as KanaMode,
  sets: new Set<KanaSet>(['base', 'dak', 'han', 'yoon']),
  /** Chart tab. */
  tab: 'base' as KanaSet,
  /** Whether the chart is visible during a round. */
  open: true,
  /** Character shown in the detail dialog. */
  detail: null as string | null,
  /** Which pane is shown on narrow screens. */
  pane: 'play' as 'play' | 'board',
  selecting: false,
  selection: [] as string[],
})
let uid = 0

/** Answer options are drawn once per question and cached outside reactive state. */
const optionCache = new WeakMap<object, string[]>()
function drawOptions(owner: object, k: string, pools: string[][]) {
  const cached = optionCache.get(toRaw(owner))
  if (cached) return cached
  const out: string[] = []
  const used = new Set([kana.item(k).r])
  for (const pool of pools) {
    for (const x of shuffle(pool)) {
      if (out.length >= 3) break
      if (x !== k && !used.has(kana.item(x).r)) {
        out.push(x)
        used.add(kana.item(x).r)
      }
    }
  }
  const opts = shuffle([k, ...out])
  optionCache.set(toRaw(owner), opts)
  return opts
}

function scrollToPlay() {
  nextTick(() => {
    const el = document.getElementById('play')
    // On wide screens the pane scrolls by itself: a round starts at its top, however far down the menu was.
    if (el) el.scrollTop = 0
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  })
}

const doneChars = () => kana.lessons.filter(l => progress.data.done[l.id]).flatMap(l => l.chars)
const nextLesson = () => kana.lessons.find(l => !progress.data.done[l.id])
const pool = () => [...ui.sets].flatMap(s => kana.sets[s])

/* ---------- learn ---------- */

function learnLesson(les: KanaLesson) {
  ui.pane = 'play'
  ui.tab = les.set
  ui.open = true
  ui.selecting = false
  const q = shuffleApart(les.chars.flatMap(k => [
    { k, dir: 'k2r' as const }, { k, dir: 'k2r' as const }, { k, dir: 'r2k' as const },
  ]), (x: LearnQuestion) => x.k) as LearnQuestion[]
  const prev = doneChars().filter(k => !les.chars.includes(k))
  for (const k of progress.sampleKana(prev, Math.min(5, prev.length))) {
    q.push({ k, dir: Math.random() < 0.5 ? 'k2r' : 'r2k', rev: true })
  }
  game.value = { m: 'learn', uid: ++uid, les, ph: 'intro', q, qi: 0, pick: null, miss: new Set() }
  scrollToPlay()
}

function learnById(id: string) {
  const g = game.value
  const les = id === 'custom' ? (g.m === 'learn' && g.les.custom ? g.les : undefined) : kana.lessons.find(l => l.id === id)
  if (les) learnLesson(les)
}

function learnCustom(chars: string[]) {
  learnLesson({ id: 'custom', custom: true, set: kana.item(chars[0]!).set, chars })
}

function learnOptions(g: LearnGame, it: LearnQuestion) {
  return drawOptions(it, it.k, [g.les.chars, doneChars(), kana.sets[kana.item(it.k).set], kana.all])
}

function learnPick(v: string) {
  const g = game.value
  if (g.m !== 'learn' || g.ph !== 'quiz' || g.pick) return
  const it = g.q[g.qi]!
  g.pick = v
  const good = v === it.k
  progress.recordKana(it.k, good)
  if (!good) {
    g.miss.add(it.k)
    if (!it.again) g.q.push({ k: it.k, dir: it.dir, again: true })
  }
  if (good) {
    const cur = g.qi
    setTimeout(() => {
      const h = game.value
      if (h.m === 'learn' && h.uid === g.uid && h.ph === 'quiz' && h.qi === cur && h.pick) learnNext()
    }, 650)
  }
}

function learnTimeout() {
  const g = game.value
  if (g.m !== 'learn' || g.pick) return
  const it = g.q[g.qi]!
  g.pick = TIMED_OUT
  progress.recordKana(it.k, false)
  g.miss.add(it.k)
  if (!it.again) g.q.push({ k: it.k, dir: it.dir, again: true })
}

function learnNext() {
  const g = game.value
  if (g.m !== 'learn') return
  if (g.ph === 'intro') {
    g.ph = 'quiz'
    ui.open = false
    scrollToPlay()
    return
  }
  if (g.ph === 'quiz') {
    if (!g.pick) return
    g.pick = null
    g.qi++
    if (g.qi >= g.q.length) {
      g.ph = 'end'
      if (!g.les.custom) progress.data.done[g.les.id] = true
      ui.open = true
      scrollToPlay()
    }
  }
}

/* ---------- fill & match rounds ---------- */

/** Characters in a normal round. Only rounds of at most this size can set the score record. */
export const ROUND_SIZE = 20

function startRound(list: string[], full = false) {
  if (!list.length) return
  ui.pane = 'play'
  ui.open = false
  const base = { uid: ++uid, done: false, peek: false, score: 0, wrong: [], rec: false, list, full }
  if (ui.mode === 'fill') {
    game.value = { ...base, m: 'fill', to: false, items: shuffle(list).map(k => ({ k, hint: progress.kanaWeak(k), v: '' })) }
  } else {
    // Batches of up to 5 with no two characters sharing a reading.
    const bs: string[][] = []
    for (const k of shuffle(list)) {
      let b = bs.find(b => b.length < 5 && !b.some(x => kana.item(x).r === kana.item(k).r))
      if (!b) bs.push(b = [])
      b.push(k)
    }
    game.value = {
      ...base, m: 'match', bs, b: 0, got: [], sl: null, sr: null, wr: null,
      errs: new Set(), conf: {}, toN: 0, toMsg: '', L: shuffle(bs[0]!), R: shuffle(bs[0]!),
    }
  }
}

const newRound = () => startRound(progress.sampleKana(pool(), ROUND_SIZE))
/** Every character of the chosen sets, in random order. */
const fullRound = () => startRound(pool(), true)

function endRound(g: FillGame | MatchGame) {
  // Longer rounds score more, so they would make the record meaningless.
  const rec = progress.kanaRecords(kana.script)
  if (g.list.length <= ROUND_SIZE && g.score > rec.best) {
    rec.best = g.score
    g.rec = true
  }
  ui.open = true
  scrollToPlay()
}

function grade() {
  const g = game.value
  if (g.m !== 'fill' || g.done) return
  let score = 0
  g.wrong = []
  for (const it of g.items) {
    const v = normRomaji(it.v)
    it.good = kana.isReading(it.k, v)
    progress.recordKana(it.k, it.good)
    if (it.good) score += (it.hint ? 5 : 10) * (g.peek ? 0.5 : 1)
    else g.wrong.push({ k: it.k, v, conf: v ? kana.readsAs(v, it.k) : null })
  }
  g.score = Math.round(score)
  g.done = true
  endRound(g)
}

/** Moves to the next batch, or ends the round. Returns true when the round ended. */
function matchAdvance(g: MatchGame) {
  g.b++
  if (g.b >= g.bs.length) {
    g.score = Math.round(g.score)
    g.done = true
    g.wrong = [...g.errs].map(k => ({ k, v: g.conf[k] ? kana.item(g.conf[k]).r : '', conf: g.conf[k] ?? null }))
    endRound(g)
    return true
  }
  g.got = []
  g.L = shuffle(g.bs[g.b]!)
  g.R = shuffle(g.bs[g.b]!)
  return false
}

function matchClick(side: 'l' | 'r', k: string) {
  const g = game.value
  if (g.m !== 'match' || g.done || g.wr || g.got.includes(k)) return
  g.toMsg = ''
  if (side === 'l') g.sl = g.sl === k ? null : k
  else g.sr = g.sr === k ? null : k
  if (!g.sl || !g.sr) return
  const l = g.sl, r = g.sr
  g.sl = g.sr = null
  if (l === r || kana.item(l).r === kana.item(r).r) {
    g.got.push(l)
    if (l !== r) g.got.push(r)
    if (!g.errs.has(l)) {
      progress.recordKana(l, true)
      g.score += 10 * (g.peek ? 0.5 : 1)
    }
    if (g.got.length >= g.bs[g.b]!.length) {
      // Leaves the last pair on screen long enough to turn green (spec 09, R6).
      const b = g.b
      setTimeout(() => {
        const h = game.value
        if (h.m === 'match' && h.uid === g.uid && h.b === b && !h.done) matchAdvance(h)
      }, 350)
    }
  } else {
    if (!g.errs.has(l)) {
      g.errs.add(l)
      g.conf[l] = r
      progress.recordKana(l, false)
    }
    g.wr = [l, r]
    setTimeout(() => { g.wr = null }, 550)
  }
}

function matchTimeout() {
  const g = game.value
  if (g.m !== 'match') return
  const left = g.bs[g.b]!.filter(k => !g.got.includes(k))
  for (const k of left) {
    if (!g.errs.has(k)) {
      g.errs.add(k)
      progress.recordKana(k, false)
    }
  }
  g.toN += left.length
  g.toMsg = left.map(k => k + ' = ' + kana.item(k).r).join(' · ')
  g.sl = g.sr = null
  g.wr = null
  matchAdvance(g)
}

/** Shows the chart during a round; in fill and match this halves the score. */
function reveal() {
  ui.open = true
  const g = game.value
  if ((g.m === 'fill' || g.m === 'match') && !g.done) g.peek = true
  ui.pane = 'board'
  window.scrollTo(0, 0)
}

/* ---------- test ---------- */

function startTest() {
  ui.mode = 'test'
  ui.pane = 'play'
  let rest = shuffle(pool())
  const n = rest.length
  const steps: TestStep[] = []
  while (rest.length) {
    const r = Math.random()
    if (r < 0.3 && rest.length >= 5) {
      const b: string[] = []
      for (const k of rest) {
        if (b.length < 5 && !b.some(x => kana.item(x).r === kana.item(k).r)) b.push(k)
      }
      if (b.length === 5) {
        rest = rest.filter(k => !b.includes(k))
        steps.push({ t: 'match', chars: b, L: shuffle(b), R: shuffle(b), got: [], errs: [] })
        continue
      }
    }
    const k = rest.shift()!
    steps.push(r < 0.62 ? { t: 'type', k } : { t: 'choose', k, dir: Math.random() < 0.5 ? 'k2r' : 'r2k' })
  }
  game.value = { m: 'test', uid: ++uid, steps, i: 0, n, res: {}, done: false, score: 0, rec: false, sl: null, sr: null, wr: null }
  ui.open = false
  ui.detail = null
  ui.selecting = false
  scrollToPlay()
}

function testMark(g: TestGame, k: string, ok: boolean, style: TestStyle, v?: string) {
  if (g.res[k]) return
  g.res[k] = { ok, style, v }
  progress.recordKana(k, ok)
}

function testOptions(st: Extract<TestStep, { t: 'choose' }>) {
  const confusable = kana.groups.filter(gr => gr.c.includes(st.k)).flatMap(gr => [...gr.c])
  return drawOptions(st, st.k, [confusable, kana.sets[kana.item(st.k).set], kana.all])
}

function testAnswer(v: string) {
  const g = game.value
  if (g.m !== 'test') return
  const st = g.steps[g.i]
  if (!st || st.t === 'match' || st.ans !== undefined || st.timeout) return
  let ok: boolean
  if (st.t === 'type') {
    v = normRomaji(v)
    ok = kana.isReading(st.k, v)
    st.ans = v
    testMark(g, st.k, ok, 'type', v)
  } else {
    ok = v === st.k
    st.ans = v
    testMark(g, st.k, ok, 'choose', ok || !v ? '' : st.dir === 'k2r' ? kana.item(v).r : v)
  }
  st.ok = ok
  if (ok) {
    const i = g.i
    setTimeout(() => {
      const h = game.value
      if (h.m === 'test' && h.uid === g.uid && h.i === i && !h.done) testNext()
    }, 650)
  }
}

function testMatch(side: 'l' | 'r', k: string) {
  const g = game.value
  if (g.m !== 'test') return
  const st = g.steps[g.i]!
  if (st.t !== 'match' || st.timeout || g.wr || st.got.includes(k)) return
  if (side === 'l') g.sl = g.sl === k ? null : k
  else g.sr = g.sr === k ? null : k
  if (!g.sl || !g.sr) return
  const l = g.sl, r = g.sr
  g.sl = g.sr = null
  if (l === r) {
    st.got.push(l)
    if (!st.errs.includes(l)) testMark(g, l, true, 'match')
    if (st.got.length === st.chars.length) {
      setTimeout(() => {
        const h = game.value
        if (h.m === 'test' && h.uid === g.uid && h.steps[h.i] === st) testNext()
      }, 350)
    }
  } else {
    if (!st.errs.includes(l)) {
      st.errs.push(l)
      testMark(g, l, false, 'match', kana.item(r).r)
    }
    g.wr = [l, r]
    setTimeout(() => { g.wr = null }, 550)
  }
}

function testTimeout() {
  const g = game.value
  if (g.m !== 'test') return
  const st = g.steps[g.i]!
  st.timeout = true
  g.sl = g.sr = null
  g.wr = null
  if (st.t === 'match') {
    st.left = st.chars.filter(k => !st.got.includes(k))
    for (const k of st.left) {
      testMark(g, k, false, 'match', '')
      g.res[k]!.to = true
    }
    st.got = [...st.chars]
  } else {
    st.ans = ''
    st.ok = false
    testMark(g, st.k, false, st.t, '')
    g.res[st.k]!.to = true
  }
}

function testNext() {
  const g = game.value
  if (g.m !== 'test' || g.done) return
  const st = g.steps[g.i]!
  if (st.t !== 'match' && st.ans === undefined) return
  if (st.t === 'match' && st.got.length < st.chars.length) return
  g.i++
  if (g.i >= g.steps.length) {
    g.done = true
    ui.open = true
    const ok = Object.values(g.res).filter(x => x.ok).length
    g.score = ok
    const pct = Math.round(ok / g.n * 100)
    const rec = progress.kanaRecords(kana.script)
    const old = rec.test
    rec.test = { ok, n: g.n, best: Math.max(pct, old ? old.best : 0) }
    g.rec = !old || pct > old.best
  }
}

const testWrong = (g: TestGame) => Object.keys(g.res).filter(k => !g.res[k]!.ok)

/* ---------- timer ---------- */

const timerSpec = computed<TimerSpec | null>(() => {
  const g = game.value
  const ms = progress.limitMs()
  if (g.m === 'test' && !g.done) {
    const st = g.steps[g.i]!
    const running = st.t === 'match' ? !st.timeout && st.got.length < st.chars.length : st.ans === undefined && !st.timeout
    return { key: `t${g.uid}_${g.i}`, ms: ms * (st.t === 'match' ? 3 : 1), running, onExpire: testTimeout }
  }
  if (g.m === 'learn' && g.ph === 'quiz') return { key: `l${g.uid}_${g.qi}`, ms, running: !g.pick, onExpire: learnTimeout }
  if (g.m === 'fill' && !g.done) {
    return { key: `f${g.uid}`, ms: ms * g.items.length, running: true, onExpire: () => { g.to = true; grade() } }
  }
  if (g.m === 'match' && !g.done) return { key: `m${g.uid}_${g.b}`, ms: ms * 3, running: g.got.length < g.bs[g.b]!.length, onExpire: matchTimeout }
  return null
})

/* ---------- set filter & chart selection ---------- */

function toggleSet(s: KanaSet) {
  if (ui.sets.has(s)) ui.sets.delete(s)
  else ui.sets.add(s)
}


function toggleMany(ks: string[]) {
  ks = ks.filter(k => k !== '・')
  if (ks.every(k => ui.selection.includes(k))) ui.selection = ui.selection.filter(k => !ks.includes(k))
  else for (const k of ks) if (!ui.selection.includes(k)) ui.selection.push(k)
}

function memorizeSelection() {
  if (!ui.selection.length) return
  const chars = [...ui.selection]
  ui.selection = []
  learnCustom(chars)
}

/* ---------- section ---------- */

function toMenu() {
  game.value = { m: 'idle' }
  ui.open = true
}

/** Whether a round is in progress, so the chart should be covered. */
const inRound = computed(() => {
  const g = game.value
  return ((g.m === 'fill' || g.m === 'match' || g.m === 'test') && !g.done) || (g.m === 'learn' && g.ph === 'quiz')
})

/**
 * Switches the alphabet being studied. Rounds and chart selections belong to one script,
 * so they are dropped; the chosen mode, sets and time limit are kept.
 */
function setScript(s: KanaScript) {
  if (kana.script === s) return
  toMenu()
  ui.detail = null
  ui.selection = []
  ui.selecting = false
  kana.setScript(s)
}

/** State and actions of the kana section (hiragana or katakana). State lives for the whole visit. */
export function useKanaGame() {
  return {
    game, ui, inRound, timerSpec,
    pool, doneChars, nextLesson,
    learnById, learnCustom, learnOptions, learnPick, learnNext,
    newRound, fullRound, startRound, grade, matchClick, reveal,
    startTest, testOptions, testAnswer, testMatch, testNext, testWrong,
    toggleSet, toggleMany, memorizeSelection, toMenu, setScript,
    /** Resets the section when the learner leaves it. */
    leave() {
      toMenu()
      ui.detail = null
    },
  }
}
