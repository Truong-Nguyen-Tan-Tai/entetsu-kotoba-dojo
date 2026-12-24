import type { KanaScript, VerbForm } from '~/data/types'

/**
 * All learning progress, kept in one localStorage object.
 *
 * The key and the shape match the earlier katakana-dojo site, so progress saved
 * there is picked up on the same origin. Change the shape only with a migration
 * in `load()`; bump the key only if no migration is possible.
 */
const KEY = 'katakana-dojo-v3'

export const GOAL = 50

export interface Stat {
  /** Weakness score, 0–6. Wrong answers raise it by 2, right ones lower it by 1. */
  s: number
  /** Right answers. */
  c: number
  /** Wrong answers. */
  w: number
}

export interface TestRecord {
  ok: number
  n: number
  /** Best score, in percent. */
  best: number
}

/** Round record and last test of one kana script. */
export interface KanaRecords {
  /** Best round score in fill and match modes. */
  best: number
  /** Last kana test. */
  test?: TestRecord
}

export interface Progress extends KanaRecords {
  /** Kana stats, by character (hiragana and katakana are different keys). */
  s: Record<string, Stat>
  /** Kana: right answers toward GOAL, by character. */
  n: Record<string, number>
  /** Finished kana lessons, by lesson id (hiragana ids start with "h-"). */
  done: Record<string, boolean>
  /** `best` and `test` above are katakana's (the old site had only katakana); these are hiragana's. */
  hira: KanaRecords
  /** Vocab stats, by word id. */
  v: Record<string, Stat>
  /** Finished vocab groups, keyed '<lesson>-<group>'. */
  vdone: Record<string, boolean>
  /** Last vocab test, by lesson. */
  vtests: Record<string, TestRecord>
  /** Chosen vocab lesson. */
  vbai?: number
  /** Vocab study options (spec 05, section 5): the mode, and the question types that are on (at least one). */
  vmode?: 'learn' | 'match' | 'test'
  vq?: ('j2v' | 'v2j' | 'type')[]
  /** Whether a vocab test mixes in match rounds (default on). */
  vtm?: boolean
  /** Conjugation stats (spec 07, "7c-2, 7c-3"), keyed '<ます form in kana>:<form>' (`たべます:te`). */
  conj: Record<string, Stat>
  /** Conjugation drill options: the forms asked and the question types that are on (at least one each). */
  gforms?: VerbForm[]
  gq?: ('choose' | 'type')[]
  /** Last opened section; 'kana' is katakana (the name is kept from old saves). */
  sec?: 'kana' | 'hira' | 'vocab' | 'grammar'
  /** Seconds per question; 0 means no limit. */
  tlim?: number
}

function load(): Progress {
  const d: Progress & { vtest?: TestRecord } = { s: {}, n: {}, done: {}, best: 0, hira: { best: 0 }, v: {}, vdone: {}, vtests: {}, conj: {} }
  if (import.meta.client) {
    try {
      const x = JSON.parse(localStorage.getItem(KEY) ?? 'null')
      if (x) Object.assign(d, x)
    } catch { /* corrupt storage: start fresh */ }
  }
  d.hira ??= { best: 0 }
  d.v ??= {}
  d.vdone ??= {}
  d.vtests ??= {}
  d.conj ??= {}
  // Old saves keyed vocab groups without the lesson number (lesson 1 only).
  for (const k of Object.keys(d.vdone)) {
    if (/^\d+$/.test(k)) {
      d.vdone['1-' + k] = d.vdone[k]!
      delete d.vdone[k]
    }
  }
  // Old saves kept a single vocab test result, for lesson 1.
  if (d.vtest) {
    d.vtests[1] = d.vtest
    delete d.vtest
  }
  return d
}

const data = reactive(load())
let saveTimer: ReturnType<typeof setTimeout> | undefined

if (import.meta.client) {
  watch(data, () => {
    clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      try { localStorage.setItem(KEY, JSON.stringify(data)) } catch { /* storage full or blocked */ }
    }, 100)
  }, { deep: true })
}

const blank = (): Stat => ({ s: 0, c: 0, w: 0 })

function record(table: Record<string, Stat>, key: string | number, good: boolean) {
  const x = { ...blank(), ...table[key] }
  if (good) {
    x.c++
    x.s = Math.max(0, x.s - 1)
  } else {
    x.w++
    x.s = Math.min(6, x.s + 2)
  }
  table[key] = x
}

/** Sampling weight: weak items come up more often; unseen items sit in between. */
const weightOf = (x: Stat | undefined) => (x ? 1 + 2 * x.s : 2.5)

/** Colour tier of the GOAL progress bar. */
export const goalTier = (c: number) => (c >= GOAL ? 'g' : c >= 40 ? 'b' : c >= 20 ? 'y' : c > 0 ? 'r' : '')

export function useProgress() {
  const kanaStat = (k: string) => data.s[k] ?? blank()
  const vocabStat = (id: number) => data.v[id] ?? blank()
  return {
    data,
    /** Time limit per question, in ms (0 = none). */
    limitMs: () => (data.tlim || 0) * 1000,

    kanaStat,
    kanaCount: (k: string) => data.n[k] ?? 0,
    kanaWeak: (k: string) => kanaStat(k).s >= 3,
    recordKana(k: string, good: boolean) {
      if (good) data.n[k] = (data.n[k] ?? 0) + 1
      record(data.s, k, good)
    },
    /** Round record and last test of a script. Katakana keeps the original top-level fields. */
    kanaRecords: (script: KanaScript): KanaRecords => (script === 'hira' ? data.hira : data),
    sampleKana: (pool: readonly string[], n: number) => weightedSample(pool, n, k => weightOf(data.s[k])),

    vocabStat,
    vocabCount: (id: number) => vocabStat(id).c,
    vocabWeak: (id: number) => vocabStat(id).s >= 3,
    recordVocab: (id: number, good: boolean) => record(data.v, id, good),
    sampleVocab: (pool: readonly number[], n: number) => weightedSample(pool, n, id => weightOf(data.v[id])),

    conjWeak: (key: string) => (data.conj[key]?.s ?? 0) >= 3,
    recordConj: (key: string, good: boolean) => record(data.conj, key, good),
    sampleConj: (pool: readonly string[], n: number) => weightedSample(pool, n, k => weightOf(data.conj[k])),
  }
}
