import type { ApiLesson, MinnaLesson, VocabWord } from '~/data/types'

/**
 * Whether vocabulary is shown with kanji (as ruby, with "read the kanji" questions).
 * Off for now: learners are at N5–N4 level, so words are shown in kana only.
 * The data keeps its {漢字|かな} markup, so turning this on brings kanji back everywhere.
 */
export const SHOW_KANJI = false

/** The course whose lessons the Japanese edition shows. */
const COURSE = 'ja-vi'

export type ContentStatus = 'idle' | 'loading' | 'ready' | 'error'

type ApiWord = ApiLesson['groups'][number]['words'][number]

interface Catalog {
  /** Every word, by lesson number, then by position in the lesson. */
  words: VocabWord[]
  byId: Map<number, VocabWord>
  lessons: Record<number, MinnaLesson>
}

const catalog = shallowRef<Catalog>({ words: [], byId: new Map(), lessons: {} })
const status = ref<ContentStatus>('idle')
let pending: Promise<void> | null = null

function toWord(w: ApiWord, lessonNo: number, group: number): VocabWord {
  const m = SHOW_KANJI ? w.markup : furiganaKana(w.markup)
  const r = w.romaji ?? ''
  return {
    id: w.id,
    m,
    r,
    vi: w.meaning,
    l: group,
    b: lessonNo,
    base: furiganaBase(m),
    kana: furiganaKana(m),
    kanji: /\{/.test(m),
    typ: !!r && !/[～［。？（]/.test(m) && !/ /.test(r),
    irregular: !!w.irregular,
    note: w.note ?? null,
  }
}

function build(lessons: ApiLesson[]): Catalog {
  const sorted = [...lessons].sort((a, b) => a.no - b.no)
  // The API nests words in groups; a lesson's word list is in textbook order, across groups.
  const words = sorted.flatMap(les => les.groups
    .flatMap(g => g.words.map(w => ({ w, group: g.position })))
    .sort((a, b) => a.w.position - b.w.position)
    .map(({ w, group }) => toWord(w, les.no, group)))
  return {
    words,
    byId: new Map(words.map(w => [w.id, w])),
    lessons: Object.fromEntries(sorted.map(l => [l.no, {
      no: l.no,
      kind: l.kind ?? 'lesson',
      title: l.title,
      patterns: l.patterns ?? [],
      groups: [...l.groups].sort((a, b) => a.position - b.position).map(g => g.name),
    }])),
  }
}

/** Loads the vocabulary from the backend once; later calls reuse it. After an error, calling it again retries. */
function load(): Promise<void> {
  if (status.value === 'ready') return Promise.resolve()
  pending ??= (async () => {
    status.value = 'loading'
    try {
      catalog.value = build(await $fetch<ApiLesson[]>(`/api/courses/${COURSE}/lessons`, {
        // The session ended while the app was open: sign in again.
        onResponseError: ({ response }) => { if (response.status === 401) useAuth().expired() },
      }))
      status.value = 'ready'
    } catch {
      status.value = 'error'
    } finally {
      pending = null
    }
  })()
  return pending
}

/**
 * Read access to the Minna no Nihongo vocabulary, loaded from the backend
 * (the `auth` middleware starts the load once someone is signed in).
 * The properties are getters over the loaded catalog, which is empty until `status`
 * is 'ready', so read them when needed instead of destructuring them once.
 */
/** Loads again, after the editor has changed the content. */
function reload(): Promise<void> {
  if (pending) return pending
  status.value = 'idle'
  return load()
}

export function useMinna() {
  return {
    get status() { return status.value },
    load,
    reload,
    get words() { return catalog.value.words },
    get lessons() { return catalog.value.lessons },
    word: (id: number) => catalog.value.byId.get(id)!,
    idsOf: (lessonNo: number) => catalog.value.words.filter(w => w.b === lessonNo).map(w => w.id),
    /** `Bài 3 · Giới thiệu`, or a topic's title alone (`Số đếm`). */
    lessonLabel: (no: number) => {
      const l = catalog.value.lessons[no]
      return !l ? `Bài ${no}` : l.kind === 'topic' ? l.title : `Bài ${no} · ${l.title}`
    },
    /** `Bài 3`, or a topic's title (`Số đếm`). */
    lessonName: (no: number) => {
      const l = catalog.value.lessons[no]
      return l?.kind === 'topic' ? l.title : `Bài ${no}`
    },
  }
}
