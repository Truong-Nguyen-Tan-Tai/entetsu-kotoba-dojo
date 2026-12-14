/** Normalizes a typed kana answer: lower case, letters only. */
export const normRomaji = (v: string) => v.trim().toLowerCase().replace(/[^a-z]/g, '')

const CANON: [RegExp, string][] = [
  [/ā/g, 'aa'], [/ī/g, 'ii'], [/ū/g, 'uu'], [/ē/g, 'ee'], [/ō/g, 'ou'],
  [/[^a-z]/g, ''],
  [/sha/g, 'sya'], [/shu/g, 'syu'], [/sho/g, 'syo'], [/shi/g, 'si'],
  [/cha/g, 'tya'], [/chu/g, 'tyu'], [/cho/g, 'tyo'], [/chi/g, 'ti'],
  [/tsu/g, 'tu'], [/fu/g, 'hu'],
  [/ja/g, 'zya'], [/ju/g, 'zyu'], [/jo/g, 'zyo'], [/ji/g, 'zi'],
  [/nn/g, 'n'], [/ou|oo/g, 'o'], [/uu/g, 'u'], [/aa/g, 'a'], [/ee/g, 'e'],
]

/**
 * Reduces romaji to one canonical spelling so that Hepburn, Kunrei, macrons and
 * long-vowel variants compare equal (shi = si, tsu = tu, ō = ou = o, and so on).
 */
export const canonRomaji = (x: string) =>
  CANON.reduce((s, [re, to]) => s.replace(re, to), String(x).toLowerCase())
