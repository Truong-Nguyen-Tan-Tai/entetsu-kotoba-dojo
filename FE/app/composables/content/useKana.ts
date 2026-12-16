import type { ConfusableGroup, KanaBoardLayout, KanaItem, KanaLesson, KanaScript, KanaSet } from '~/data/types'
import {
  ALT_BASE, ALT_DAKUTEN, ALT_YOON, BASE_CHART_ROWS, BASE_LESSON_ROWS, CHART_COLUMNS, CHART_NOTES,
  CONFUSABLE_GROUPS, DAKUTEN_NOTES, DAKUTEN_ROWS, HANDAKUTEN_ROW, HIRAGANA_BASE, HIRAGANA_CONFUSABLE_GROUPS,
  KANA_BASE, SET_INFO, SET_STEPS, YOON_BASES, YOON_LESSON_BASES, YOON_SMALL, YOON_VOWELS,
} from '~/data/ja/kana'

/** Katakana ァ–ヶ sit 0x60 above their hiragana; everything else (・, ー, ゛, Latin, Vietnamese) is kept. */
const toHiragana = (s: string) =>
  [...s].map(c => (c >= 'ァ' && c <= 'ヶ' ? String.fromCharCode(c.charCodeAt(0) - 0x60) : c)).join('')

export const SCRIPT_NAMES: Record<KanaScript, string> = { hira: 'Hiragana', kata: 'Katakana' }

/**
 * Builds the characters, lessons and charts of one script. The rows are written in katakana;
 * for hiragana every character is converted, and the basic mnemonics and look-alikes are its own.
 */
function buildCatalog(script: KanaScript) {
  const conv = script === 'hira' ? toHiragana : (s: string) => s
  const otherOf = script === 'hira' ? (s: string) => s : toHiragana
  const mnemonics = script === 'hira' ? HIRAGANA_BASE : KANA_BASE
  /** Katakana lesson ids are kept as they were, so saved "done" marks still match. */
  const idPrefix = script === 'hira' ? 'h-' : ''

  const items: Record<string, KanaItem> = {}
  const sets: Record<KanaSet, string[]> = { base: [], dak: [], han: [], yoon: [] }
  /**
   * `kk` is the katakana spelling; the item is stored under its spelling in this script.
   * `m` is used as given: generated notes are passed through `conv`, but the basic
   * mnemonics are not, because they compare with the other script on purpose.
   */
  const add = (kk: string, r: string, set: KanaSet, m: string, alt: string[] = [], base: string | null = null) => {
    const k = conv(kk)
    items[k] = { k, r, set, m, alt, base: base && conv(base), other: otherOf(kk) }
    sets[set].push(k)
  }

  KANA_BASE.forEach(([k, r], i) => add(k, r, 'base', mnemonics[i]![2], ALT_BASE[r] ?? []))

  for (const [baseRow, row, romaji] of DAKUTEN_ROWS) {
    const rs = romaji.split(' ')
    ;[...row].forEach((k, j) => {
      const b = baseRow[j]!
      const note = `${b} (${items[conv(b)]!.r}) thêm dấu ゛ (hai chấm) → âm đục ${rs[j]}.` + (DAKUTEN_NOTES[k] ?? '')
      add(k, rs[j]!, 'dak', conv(note), ALT_DAKUTEN[k] ?? [], b)
    })
  }

  {
    const [baseRow, row, romaji] = HANDAKUTEN_ROW
    const rs = romaji.split(' ')
    ;[...row].forEach((k, j) => {
      const b = baseRow[j]!
      add(k, rs[j]!, 'han', conv(`${b} (${items[conv(b)]!.r}) thêm vòng tròn ゜ → âm bán đục ${rs[j]}.`), [], b)
    })
  }

  for (const b of YOON_BASES) {
    const br = items[conv(b)]!.r
    const stem = br === 'shi' ? 'sh' : br === 'chi' ? 'ch' : br === 'ji' ? 'j' : br.slice(0, -1) + 'y'
    ;[...YOON_SMALL].forEach((s, j) => {
      const r = stem + YOON_VOWELS[j]
      add(b + s, r, 'yoon',
        conv(`${b} (${br}) + ${s} viết nhỏ (y${YOON_VOWELS[j]}) → đọc liền thành ${r}. Chữ ${YOON_SMALL} luôn viết nhỏ hơn chữ đứng trước.`),
        ALT_YOON[r] ?? [], b)
    })
  }

  const chars = (row: string) => [...conv(row)]
  const lessons: KanaLesson[] = [
    ...BASE_LESSON_ROWS.map((r, i) => ({ id: idPrefix + 'b' + i, set: 'base' as const, chars: chars(r) })),
    ...DAKUTEN_ROWS.map((d, i) => ({ id: idPrefix + 'd' + i, set: 'dak' as const, chars: chars(d[1]) })),
    { id: idPrefix + 'h0', set: 'han', chars: chars(HANDAKUTEN_ROW[1]) },
    ...YOON_LESSON_BASES.map((bs, i) => ({
      id: idPrefix + 'y' + i, set: 'yoon' as const, chars: [...bs].flatMap(b => [...YOON_SMALL].map(x => conv(b + x))),
    })),
  ]

  const layouts: Record<KanaSet, KanaBoardLayout> = {
    base: { cols: 5, rows: BASE_CHART_ROWS.map(chars), note: conv(CHART_NOTES.base) },
    dak: { cols: 5, rows: DAKUTEN_ROWS.map(d => chars(d[1])), note: conv(CHART_NOTES.dak) },
    han: { cols: 5, rows: [chars(HANDAKUTEN_ROW[1])], note: conv(CHART_NOTES.han) },
    yoon: { cols: 3, rows: [...YOON_BASES].map(b => [...YOON_SMALL].map(s => conv(b + s))), note: conv(CHART_NOTES.yoon) },
  }

  const groups: ConfusableGroup[] = script === 'hira' ? HIRAGANA_CONFUSABLE_GROUPS : CONFUSABLE_GROUPS

  return { items, sets, all: Object.keys(items), lessons, layouts, groups }
}

const catalogs = { hira: buildCatalog('hira'), kata: buildCatalog('kata') }
/** The script being studied. The page sets it before its components are created. */
const script = ref<KanaScript>('kata')

/**
 * Read access to the kana content of the script being studied: characters, lessons,
 * chart layouts, look-alikes. Read the properties when needed (not destructured once),
 * so they follow the current script.
 */
export function useKana() {
  const cat = () => catalogs[script.value]
  // Falls back to the other script: while one kana page replaces the other, the old one may render once more.
  const item = (k: string) => (cat().items[k] ?? catalogs.hira.items[k] ?? catalogs.kata.items[k])!
  /** Whether `v` (already normalized) is a correct reading of `k`. */
  const isReading = (k: string, v: string) => v === item(k).r || item(k).alt.includes(v)
  /** Another character that reads as `v`, to show what the learner confused `k` with. */
  const readsAs = (v: string, k: string) => {
    const c = cat().all.filter(x => x !== k && isReading(x, v))
    return c.find(x => item(x).set === item(k).set) ?? c[0] ?? null
  }
  return {
    get script() { return script.value },
    /** Name of the script being studied, and of the other one. */
    get name() { return SCRIPT_NAMES[script.value] },
    get otherName() { return SCRIPT_NAMES[script.value === 'hira' ? 'kata' : 'hira'] },
    setScript(s: KanaScript) { script.value = s },
    get items() { return cat().items },
    get sets() { return cat().sets },
    get all() { return cat().all },
    get lessons() { return cat().lessons },
    get layouts() { return cat().layouts },
    get groups() { return cat().groups },
    item,
    isReading,
    readsAs,
    setInfo: SET_INFO,
    setSteps: SET_STEPS,
    chartColumns: CHART_COLUMNS,
  }
}
