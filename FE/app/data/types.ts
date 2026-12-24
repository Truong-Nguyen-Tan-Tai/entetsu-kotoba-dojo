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

/** A Minna lesson as the vocab screens use it (words are looked up separately, as VocabWords). */
export interface MinnaLesson {
  /** Lesson number in the textbook (from 100 for a topic). */
  no: number
  /** A textbook lesson, or a topic such as "Số đếm", shown by its title alone. */
  kind: 'lesson' | 'topic'
  title: string
  /** Sentence patterns, shown in the "Mẫu câu" tab (spec 07, 7c). */
  patterns: ApiPattern[]
  /** Group names; a word's group index (`VocabWord.l`) points into this list. */
  groups: string[]
}

/** `GET /api/courses/:code/lessons` (BE `LessonDto`, docs/spec/02-api.md). */
export interface ApiLesson {
  id: number
  no: number
  title: string
  /** A textbook lesson, or a topic such as "Số đếm" (no from 100). Missing from older backends. */
  kind?: 'lesson' | 'topic'
  groups: {
    id: number
    /** Order within the lesson, from 0. */
    position: number
    name: string
    words: {
      /** Stable id; saved progress is keyed by it. */
      id: number
      /** Order within the lesson (not the group), from 0. */
      position: number
      /** Written word with furigana markup {漢字|かな}. */
      markup: string
      romaji: string | null
      meaning: string
      audioUrl: string | null
      note?: string | null
      irregular?: boolean
    }[]
  }[]
  /** Sentence patterns (spec 07, 7c). Missing from older backends. */
  patterns?: ApiPattern[]
}

/** A sentence pattern of a lesson (BE `PatternDto`, docs/spec/07-content-editor.md, 7c). */
export interface ApiPattern {
  id: number
  position: number
  /** Kana and placeholders: `N1 は N2 です`. */
  structure: string
  meaning: string
  note: string | null
  examples: { jp: string, romaji: string, vi: string }[]
}

export interface AdminPattern extends ApiPattern {
  isActive: boolean
}

/** A word in the editor (BE `AdminWordDto`, docs/spec/07-content-editor.md): hidden ones included. */
export interface AdminWord {
  id: number
  groupId: number
  position: number
  markup: string
  romaji: string | null
  meaning: string
  note: string | null
  irregular: boolean
  isActive: boolean
}

export interface AdminGroup {
  id: number
  position: number
  name: string
  words: AdminWord[]
}

/** `GET /api/admin/courses/:code/lessons`: drafts included. */
export interface AdminLesson {
  id: number
  no: number
  title: string
  kind: 'lesson' | 'topic'
  status: 'draft' | 'published'
  groups: AdminGroup[]
  patterns: AdminPattern[]
}

export interface VocabWord {
  /** Stable word id from the backend (equal to the word's index in the old built-in list). Saved progress is keyed by it. */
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
  /** An irregular reading, marked ⚠ ("Số đếm": ついたち, しがつ…). */
  irregular: boolean
  note: string | null
}

/** A word of the owner's list (BE `RefWordDto`, docs/spec/07-content-editor.md, 7a+). */
export interface RefWord {
  kana: string
  romaji: string
  meaning: string
  level: string
  topic: string
}

/** `GET /api/admin/ref-words?q=…` or `?kana=…`. */
export interface RefWords {
  /** False until the list is imported on the server. */
  loaded: boolean
  words: RefWord[]
}

/** A form the "Chia động từ" drill asks for (docs/spec/07-content-editor.md, "7c-2, 7c-3"). */
export type VerbForm = 'dict' | 'te' | 'ta' | 'nai'
/** A section of the verb file: the forms above, plus ます. */
export type DrillForm = 'masu' | 'te' | 'nai' | 'ta' | 'dict'

/** A sentence to rebuild from its tiles (BE `DrillSentenceDto`). */
export interface ApiDrillSentence {
  /** Tiles separated by single spaces, kanji as `{漢字|かな}`. */
  jp: string
  kana: string
  vi: string
  /** Other right orders, in kana. */
  alts: string[]
}

/** A verb of the "Chia động từ" drill (BE `DrillVerbDto`). */
export interface ApiDrillVerb {
  /** With furigana markup: `{食|た}べます`. */
  masu: string
  kana: string
  meaning: string
  group: 1 | 2 | 3
  forms: Record<VerbForm, string>
  /** Forms that do not follow the rules (`いきます`: te, ta). */
  exceptions: VerbForm[]
  /** Three wrong answers per form: the usual mistakes. */
  wrong: Record<VerbForm, string[]>
}

/** `GET /api/drills` (BE `DrillsDto`). */
export interface ApiDrills {
  verbs: ApiDrillVerb[]
  forms: { form: DrillForm, patterns: { structure: string, meaning: string | null, sentences: ApiDrillSentence[] }[] }[]
  lessons: { no: number, grammar: string, sentences: ApiDrillSentence[] }[]
}
