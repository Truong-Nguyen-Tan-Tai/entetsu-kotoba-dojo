import { toRomaji } from 'wanakana';

/**
 * What the editor accepts as Japanese text (docs/spec/07-content-editor.md, API):
 * hiragana, katakana (with ー and ・), the wave dashes ～ 〜, spaces and Japanese punctuation.
 * No kanji (C4) and no Latin letters, so a romaji left unconverted is caught.
 */
const KANA_TEXT =
  /^[\u3041-\u3096\u309B-\u309F\u30A1-\u30FF\uFF5E\u301C\u3000 。、？！]+$/u;

export function isKanaText(value: string): boolean {
  return KANA_TEXT.test(value) && /[\u3041-\u3096\u30A1-\u30FA]/u.test(value);
}

/** `かいしゃ` → `kaisha`, `コーヒー` → `koohii`: the romaji stored with a word. */
export function romajiOf(kana: string): string {
  return toRomaji(kana).toLowerCase().trim();
}

/** The reading of a markup: `{私|わたし}たち` → `わたしたち`. */
export function kanaOfMarkup(markup: string): string {
  return markup.replace(/\{[^|}]*\|([^}]*)\}/g, '$1');
}

/** Whether a markup has kanji (furigana markup `{漢字|かな}`). */
export function hasKanji(markup: string): boolean {
  return markup.includes('{');
}
