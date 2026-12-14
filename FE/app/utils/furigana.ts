export interface FuriganaPart {
  text: string
  /** The reading shown above `text`, when it is kanji. */
  ruby?: string
}

const MARK = /\{([^|]+)\|([^}]+)\}/g

/** Splits markup such as `{私|わたし}たち` into plain and ruby parts. */
export function parseFurigana(markup: string): FuriganaPart[] {
  const parts: FuriganaPart[] = []
  let last = 0
  for (const m of markup.matchAll(MARK)) {
    if (m.index > last) parts.push({ text: markup.slice(last, m.index) })
    parts.push({ text: m[1]!, ruby: m[2]! })
    last = m.index + m[0].length
  }
  if (last < markup.length) parts.push({ text: markup.slice(last) })
  return parts
}

/** The written form without readings: `{私|わたし}たち` → `私たち`. */
export const furiganaBase = (markup: string) => markup.replace(MARK, '$1')
/** The reading only: `{私|わたし}たち` → `わたしたち`. */
export const furiganaKana = (markup: string) => markup.replace(MARK, '$2')
