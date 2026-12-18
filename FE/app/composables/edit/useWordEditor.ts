/**
 * The "Nhập từ mới" editor (docs/spec/07-content-editor.md, phase 7a): state and actions.
 * Admins only (the `auth` middleware keeps others out, the API answers 403 anyway).
 * Module-level state, like the games: safe because the app is client-only.
 */
import type { AdminGroup, AdminLesson, AdminWord } from '~/data/types'

const COURSE = 'ja-vi'
/** Every this many new words, a short quiz on them (spec 07, "Nhập từ mới", step 6). */
export const QUIZ_EVERY = 5

type Status = 'idle' | 'loading' | 'ready' | 'error'

const status = ref<Status>('idle')
const lessons = ref<AdminLesson[]>([])
const lessonId = ref<number | null>(null)
const groupId = ref<number | null>(null)
const busy = ref(false)
const error = ref('')
/** "Đã lưu かいしゃ", after each save. */
const notice = ref('')
/** Bumped after a save, so the romaji box is mounted again and takes the focus. */
const focusKey = ref(0)
/** Bumped when a word of the list fills the form (spec 07, 7a+), so the meaning box takes the focus. */
const meaningFocus = ref(0)
/** Learners' content changed (a published lesson): reload it when leaving the editor. */
let changed = false

const form = reactive({ romaji: '', katakana: false, meaning: '' })

interface Editing { id: number, romaji: string, katakana: boolean, meaning: string, groupId: number }
const editing = ref<Editing | null>(null)

const quiz = reactive({
  on: true,
  /** Ids of the words saved since the last quiz. */
  since: [] as number[],
  /** Ids still to ask in the running quiz. */
  queue: [] as number[],
  answer: '',
  result: null as null | 'ok' | 'bad',
})

function api<T>(path: string, options: { method?: 'POST' | 'PATCH', body?: object } = {}): Promise<T> {
  return $fetch<T>(`/api/admin${path}`, {
    ...options,
    onResponseError: ({ response }) => { if (response.status === 401) useAuth().expired() },
  })
}

const lesson = computed(() => lessons.value.find(l => l.id === lessonId.value) ?? null)

/** A lesson's words in lesson order, across its groups. */
export function wordsOf(l: AdminLesson): AdminWord[] {
  return l.groups.flatMap(g => g.words).sort((a, b) => a.position - b.position)
}

function findWord(id: number): { word: AdminWord, group: AdminGroup, lesson: AdminLesson } | null {
  for (const l of lessons.value) {
    for (const g of l.groups) {
      const word = g.words.find(w => w.id === id)
      if (word) return { word, group: g, lesson: l }
    }
  }
  return null
}

/** Puts a saved word in place, moving it if its group changed. */
function placeWord(saved: AdminWord) {
  const found = findWord(saved.id)
  const target = found?.lesson.groups.find(g => g.id === saved.groupId)
    ?? lesson.value?.groups.find(g => g.id === saved.groupId)
  if (found) found.group.words.splice(found.group.words.indexOf(found.word), 1)
  target?.words.push(saved)
}

async function run(work: () => Promise<void>) {
  if (busy.value) return
  busy.value = true
  error.value = ''
  try {
    await work()
  }
  catch (e) {
    error.value = errorMessage(e)
  }
  finally {
    busy.value = false
  }
}

async function load() {
  status.value = 'loading'
  try {
    lessons.value = await api<AdminLesson[]>(`/courses/${COURSE}/lessons`)
    status.value = 'ready'
    const keep = lessons.value.some(l => l.id === lessonId.value)
    if (!keep) {
      const last = lessons.value.filter(l => l.kind === 'lesson').at(-1)
      selectLesson(last?.id ?? null)
    }
  }
  catch {
    status.value = 'error'
  }
}

function selectLesson(id: number | null) {
  lessonId.value = id
  groupId.value = lesson.value?.groups.at(-1)?.id ?? null
  editing.value = null
  quiz.since = []
  quiz.queue = []
  error.value = ''
  notice.value = ''
}

const createLesson = (title: string) => run(async () => {
  const created = await api<AdminLesson>('/lessons', { method: 'POST', body: { courseCode: COURSE, kind: 'lesson', title } })
  lessons.value.push(created)
  selectLesson(created.id)
})

const publish = () => run(async () => {
  if (!lesson.value) return
  const updated = await api<AdminLesson>(`/lessons/${lesson.value.id}`, { method: 'PATCH', body: { status: 'published' } })
  lesson.value.status = updated.status
  changed = true
})

const createGroup = (name: string) => run(async () => {
  if (!lesson.value) return
  const group = await api<AdminGroup>(`/lessons/${lesson.value.id}/groups`, { method: 'POST', body: { name } })
  lesson.value.groups.push(group)
  groupId.value = group.id
})

const kanaPreview = computed(() => romajiToKana(form.romaji.trim(), form.katakana))

/** The same kana somewhere else in the course: a warning, not an error (spec 07, step 4). */
function duplicateOf(kana: string, exceptId?: number): { lesson: AdminLesson, word: AdminWord } | null {
  if (!kana) return null
  for (const l of lessons.value) {
    const word = wordsOf(l).find(w => w.id !== exceptId && kanaOfMarkup(w.markup) === kana)
    if (word) return { lesson: l, word }
  }
  return null
}

const addWord = () => run(async () => {
  const kana = kanaPreview.value
  if (!lesson.value || groupId.value === null || !isKanaText(kana) || !form.meaning.trim()) return
  const saved = await api<AdminWord>('/words', {
    method: 'POST',
    body: { lessonId: lesson.value.id, groupId: groupId.value, kana, meaning: form.meaning.trim() },
  })
  placeWord(saved)
  if (lesson.value.status === 'published') changed = true
  notice.value = `Đã lưu ${saved.markup}`
  form.romaji = ''
  form.meaning = ''
  focusKey.value++
  quiz.since.push(saved.id)
  if (quiz.on && quiz.since.length >= QUIZ_EVERY) {
    quiz.queue = shuffle(quiz.since)
    quiz.since = []
  }
})

function startEdit(w: AdminWord) {
  editing.value = { id: w.id, romaji: '', katakana: false, meaning: w.meaning, groupId: w.groupId }
  error.value = ''
}

function cancelEdit() {
  editing.value = null
}

/** Saves the row being edited. An empty romaji box keeps the kana as it is. */
const saveEdit = () => run(async () => {
  const e = editing.value
  if (!e || !e.meaning.trim()) return
  const kana = romajiToKana(e.romaji.trim(), e.katakana)
  if (e.romaji.trim() && !isKanaText(kana)) return
  const saved = await api<AdminWord>(`/words/${e.id}`, {
    method: 'PATCH',
    body: { meaning: e.meaning.trim(), groupId: e.groupId, ...(e.romaji.trim() && { kana }) },
  })
  placeWord(saved)
  if (lesson.value?.status === 'published') changed = true
  editing.value = null
})

const toggleActive = (w: AdminWord) => run(async () => {
  const saved = await api<AdminWord>(`/words/${w.id}`, { method: 'PATCH', body: { isActive: !w.isActive } })
  placeWord(saved)
  if (lesson.value?.status === 'published') changed = true
})

const quizWord = computed(() => {
  const id = quiz.queue[0]
  return id === undefined ? null : findWord(id)?.word ?? null
})

function answerQuiz() {
  const w = quizWord.value
  if (!w || quiz.result) return
  quiz.result = canonRomaji(quiz.answer) === canonRomaji(w.romaji ?? '') ? 'ok' : 'bad'
}

function nextQuiz() {
  quiz.queue.shift()
  quiz.answer = ''
  quiz.result = null
  if (!quiz.queue.length) focusKey.value++
}

function stopQuiz() {
  quiz.queue = []
  quiz.answer = ''
  quiz.result = null
  focusKey.value++
}

/** Leaving the editor: learners' vocabulary is loaded again if it changed. */
function leave() {
  if (changed) void useMinna().reload()
  changed = false
  editing.value = null
  stopQuiz()
}

export function useWordEditor() {
  return {
    status,
    lessons,
    lessonId,
    groupId,
    lesson,
    busy,
    error,
    notice,
    focusKey,
    meaningFocus,
    form,
    kanaPreview,
    editing,
    quiz,
    quizWord,
    load,
    leave,
    selectLesson,
    createLesson,
    publish,
    createGroup,
    duplicateOf,
    addWord,
    startEdit,
    cancelEdit,
    saveEdit,
    toggleActive,
    answerQuiz,
    nextQuiz,
    stopQuiz,
  }
}
