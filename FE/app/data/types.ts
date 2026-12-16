/** The two kana alphabets. */
export type KanaScript = 'hira' | 'kata'

/** Kana groups: basic, dakuten ゛, handakuten ゜, yōon (combined sounds). */
export type KanaSet = 'base' | 'dak' | 'han' | 'yoon'

export interface KanaItem {
  /** The character(s), in the script being studied. */
  k: string
  /** Canonical romaji. */
  r: string
  set: KanaSet
  /** Mnemonic, in Vietnamese. */
  m: string
  /** Other accepted romaji spellings. */
  alt: string[]
  /** For dakuten/handakuten/yōon: the base character it is built from. */
  base: string | null
  /** The same sound in the other script (hiragana for katakana, and the reverse). */
  other: string
}

/** Characters that are easy to mix up, with a tip that tells them apart. */
export interface ConfusableGroup {
  c: string
  t: string
}

export interface KanaLesson {
  id: string
  set: KanaSet
  chars: string[]
  /** A lesson built from the learner's own selection; it is not marked done. */
  custom?: boolean
}

export interface KanaBoardLayout {
  cols: number
  /** Rows of characters; '・' marks an empty cell. */
  rows: string[][]
  note: string
}

/**
 * One vocabulary entry: [markup, romaji, Vietnamese meaning, group index].
 * Markup writes kanji with furigana as {漢字|かな}.
 */
export type VocabRow = [markup: string, romaji: string, meaning: string, group: number]

export interface MinnaLesson {
  /** Lesson number in the textbook. */
  no: number
  title: string
  /** Group names; a row's group index points into this list. */
  groups: string[]
  words: VocabRow[]
}

export interface VocabWord {
  /** Index into the concatenation of all lessons' words. Saved progress is keyed by it. */
  id: number
  m: string
  r: string
  vi: string
  /** Group index within its lesson. */
  l: number
  /** Lesson number. */
  b: number
  /** The written form, without furigana. */
  base: string
  /** The reading, kana only. */
  kana: string
  /** Whether the word contains kanji. */
  kanji: boolean
  /** Whether the romaji can be typed as an answer (single word, not a phrase or pattern). */
  typ: boolean
}
