import { toKana, toKatakana } from 'wanakana'

/**
 * Romaji typed in the editor, as kana (docs/spec/07-content-editor.md, C2): lower case gives
 * hiragana, UPPER CASE katakana, `-` the long mark ー, `n'` a lone ん; `katakana` turns it all
 * into katakana. Letters that do not form a syllable yet stay as they are (`k`).
 */
export function romajiToKana(romaji: string, katakana = false): string {
  return katakana ? toKatakana(romaji) : toKana(romaji)
}

/** Same rule as the backend (BE `src/content/kana.ts`): kana, ー, ～, spaces, Japanese punctuation. */
const KANA_TEXT = /^[\u3041-\u3096\u309B-\u309F\u30A1-\u30FF\uFF5E\u301C\u3000 。、？！]+$/u

export function isKanaText(value: string): boolean {
  return KANA_TEXT.test(value) && /[\u3041-\u3096\u30A1-\u30FA]/u.test(value)
}

/** The reading of a furigana markup: `{私|わたし}たち` → `わたしたち`. */
export function kanaOfMarkup(markup: string): string {
  return markup.replace(/\{[^|}]*\|([^}]*)\}/g, '$1')
}
