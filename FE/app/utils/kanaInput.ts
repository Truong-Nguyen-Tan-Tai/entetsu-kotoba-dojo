import { toKana, toKatakana, toRomaji } from 'wanakana'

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

/**
 * A pattern's structure typed in romaji (spec 07, 7c): placeholders in capitals stay as they
 * are (`N1`, `V`, `A`, also before kana: `Vte` → `Vて`), the rest becomes hiragana, `~` gives 〜.
 * `N1 ha N2 desu` → `N1 は N2 です`. Kana typed in stays as it is.
 */
export function structureToKana(text: string): string {
  return text.split(/(\s+)/).map((token) => {
    if (!token.trim()) return token
    const m = /^([A-Z][0-9]*)(.*)$/.exec(token)
    if (m) return m[1] + (m[2] ? toKana(m[2].toLowerCase()) : '')
    return toKana(token)
  }).join('')
}

/** Same rule as the backend (BE `src/content/patterns.ts`): kana, placeholders, punctuation, no kanji. */
const PATTERN_TEXT = /^[\u3041-\u3096\u309B-\u309F\u30A1-\u30FFA-Za-z0-9\uFF5E\u301C\u3000 。、？！?!,.()（）/+…〜]+$/u

export function isPatternText(value: string): boolean {
  return PATTERN_TEXT.test(value)
}

/** The reading of a furigana markup: `{私|わたし}たち` → `わたしたち`. */
export function kanaOfMarkup(markup: string): string {
  return markup.replace(/\{[^|}]*\|([^}]*)\}/g, '$1')
}

/** `たべて` → `tabete`: the romaji shown under a kana sentence. */
export function romajiOfKana(kana: string): string {
  return toRomaji(kana)
}
