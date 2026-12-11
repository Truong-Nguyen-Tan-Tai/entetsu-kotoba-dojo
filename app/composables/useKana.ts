import type { KanaBoardLayout, KanaItem, KanaLesson, KanaSet } from '~/data/types'
import {
  ALT_BASE, ALT_DAKUTEN, ALT_YOON, BASE_CHART_ROWS, BASE_LESSON_ROWS, CHART_COLUMNS, CHART_NOTES,
  CONFUSABLE_GROUPS, DAKUTEN_NOTES, DAKUTEN_ROWS, HANDAKUTEN_ROW, KANA_BASE, SET_INFO, SET_STEPS,
  YOON_BASES, YOON_LESSON_BASES, YOON_SMALL, YOON_VOWELS,
} from '~/data/ja/kana'

const toHiragana = (s: string) => [...s].map(c => String.fromCharCode(c.charCodeAt(0) - 0x60)).join('')

function buildCatalog() {
  const items: Record<string, KanaItem> = {}
  const sets: Record<KanaSet, string[]> = { base: [], dak: [], han: [], yoon: [] }
  const add = (k: string, r: string, set: KanaSet, m: string, alt: string[] = [], base: string | null = null) => {
    items[k] = { k, r, set, m, alt, base, h: toHiragana(k) }
    sets[set].push(k)
  }

  for (const [k, r, m] of KANA_BASE) add(k, r, 'base', m, ALT_BASE[r] ?? [])

  for (const [baseRow, row, romaji] of DAKUTEN_ROWS) {
    const rs = romaji.split(' ')
    ;[...row].forEach((k, j) => {
      const b = baseRow[j]!
      const note = `${b} (${items[b]!.r}) thêm dấu ゛ (hai chấm) → âm đục ${rs[j]}.` + (DAKUTEN_NOTES[k] ?? '')
      add(k, rs[j]!, 'dak', note, ALT_DAKUTEN[k] ?? [], b)
    })
  }

  {
    const [baseRow, row, romaji] = HANDAKUTEN_ROW
    const rs = romaji.split(' ')
    ;[...row].forEach((k, j) => {
      const b = baseRow[j]!
      add(k, rs[j]!, 'han', `${b} (${items[b]!.r}) thêm vòng tròn ゜ → âm bán đục ${rs[j]}.`, [], b)
    })
  }

  for (const b of YOON_BASES) {
    const br = items[b]!.r
    const stem = br === 'shi' ? 'sh' : br === 'chi' ? 'ch' : br === 'ji' ? 'j' : br.slice(0, -1) + 'y'
    ;[...YOON_SMALL].forEach((s, j) => {
      const r = stem + YOON_VOWELS[j]
      add(b + s, r, 'yoon',
        `${b} (${br}) + ${s} viết nhỏ (y${YOON_VOWELS[j]}) → đọc liền thành ${r}. Chữ ャュョ luôn viết nhỏ hơn chữ đứng trước.`,
        ALT_YOON[r] ?? [], b)
    })
  }

  const lessons: KanaLesson[] = [
    ...BASE_LESSON_ROWS.map((r, i) => ({ id: 'b' + i, set: 'base' as const, chars: [...r] })),
    ...DAKUTEN_ROWS.map((d, i) => ({ id: 'd' + i, set: 'dak' as const, chars: [...d[1]] })),
    { id: 'h0', set: 'han', chars: [...HANDAKUTEN_ROW[1]] },
    ...YOON_LESSON_BASES.map((bs, i) => ({
      id: 'y' + i, set: 'yoon' as const, chars: [...bs].flatMap(b => [...YOON_SMALL].map(x => b + x)),
    })),
  ]

  const layouts: Record<KanaSet, KanaBoardLayout> = {
    base: { cols: 5, rows: BASE_CHART_ROWS.map(r => [...r]), note: CHART_NOTES.base },
    dak: { cols: 5, rows: DAKUTEN_ROWS.map(d => [...d[1]]), note: CHART_NOTES.dak },
    han: { cols: 5, rows: [[...HANDAKUTEN_ROW[1]]], note: CHART_NOTES.han },
    yoon: { cols: 3, rows: [...YOON_BASES].map(b => [...YOON_SMALL].map(s => b + s)), note: CHART_NOTES.yoon },
  }

  return { items, sets, all: Object.keys(items), lessons, layouts }
}

const catalog = buildCatalog()

/** Read access to the katakana content: characters, lessons, chart layouts. */
export function useKana() {
  const item = (k: string) => catalog.items[k]!
  /** Whether `v` (already normalized) is a correct reading of `k`. */
  const isReading = (k: string, v: string) => v === item(k).r || item(k).alt.includes(v)
  /** Another character that reads as `v`, to show what the learner confused `k` with. */
  const readsAs = (v: string, k: string) => {
    const c = catalog.all.filter(x => x !== k && isReading(x, v))
    return c.find(x => item(x).set === item(k).set) ?? c[0] ?? null
  }
  return {
    ...catalog,
    item,
    isReading,
    readsAs,
    groups: CONFUSABLE_GROUPS,
    setInfo: SET_INFO,
    setSteps: SET_STEPS,
    chartColumns: CHART_COLUMNS,
  }
}
