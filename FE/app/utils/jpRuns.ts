export interface TextRun {
  text: string
  /** Japanese characters, to be shown in the Japanese font. */
  jp: boolean
}

/** Kana, the ゛゜ marks, kanji, Japanese punctuation and full-width forms. */
const JP = /[\u3000-\u30FF\u31F0-\u31FF\u3400-\u9FFF\uFF00-\uFFEF]+/g

/** Splits a sentence into Japanese and other runs: `Giống あ nhưng` → `Giống `, `あ`, ` nhưng`. */
export function splitJpRuns(text: string): TextRun[] {
  const runs: TextRun[] = []
  let last = 0
  for (const m of text.matchAll(JP)) {
    if (m.index > last) runs.push({ text: text.slice(last, m.index), jp: false })
    runs.push({ text: m[0], jp: true })
    last = m.index + m[0].length
  }
  if (last < text.length) runs.push({ text: text.slice(last), jp: false })
  return runs
}
