/** View logic of the "Nhập từ mới" screen (`pages/ja/edit/words.vue`, `components/edit/`). */
import type { AdminWord } from '~/data/types'
import { QUIZ_EVERY, wordsOf } from './useWordEditor'

/** The page: loads the lessons, and on leaving reloads learners' vocabulary if it changed. */
export function useEditWordsPage() {
  const ed = useWordEditor()
  onMounted(() => { void ed.load() })
  onBeforeUnmount(ed.leave)
  return {
    status: ed.status,
    lesson: ed.lesson,
    quizzing: computed(() => !!ed.quizWord.value),
    retry: ed.load,
  }
}

/** The romaji box: what the typed romaji gives as kana. */
export function useEditKanaInput(romaji: Ref<string | undefined>, katakana: Ref<boolean | undefined>) {
  const kana = computed(() => romajiToKana((romaji.value ?? '').trim(), !!katakana.value))
  return {
    kana,
    /** Letters left over that are not kana yet (`k`, `ky`): the word is not finished. */
    unfinished: computed(() => !!kana.value && !isKanaText(kana.value)),
    toggle: () => { katakana.value = !katakana.value },
  }
}

/** Lesson and group pickers, new lesson, new group, publish. */
export function useEditLessonBar() {
  const ed = useWordEditor()
  const newLesson = ref('')
  const newGroup = ref('')
  const addingLesson = ref(false)
  const addingGroup = ref(false)

  const nextNo = computed(() => Math.max(0, ...ed.lessons.value.filter(l => l.kind === 'lesson').map(l => l.no)) + 1)

  async function createLesson() {
    if (!newLesson.value.trim()) return
    await ed.createLesson(newLesson.value.trim())
    if (!ed.error.value) {
      newLesson.value = ''
      addingLesson.value = false
    }
  }

  async function createGroup() {
    if (!newGroup.value.trim()) return
    await ed.createGroup(newGroup.value.trim())
    if (!ed.error.value) {
      newGroup.value = ''
      addingGroup.value = false
    }
  }

  return {
    lessonOptions: computed(() => ed.lessons.value.map(l => ({
      value: l.id,
      label: `${l.kind === 'topic' ? l.title : `Bài ${l.no} · ${l.title}`}${l.status === 'draft' ? ' (nháp)' : ''}`,
    }))),
    lessonId: computed({ get: () => ed.lessonId.value, set: (id: number | null) => ed.selectLesson(id) }),
    groupOptions: computed(() => (ed.lesson.value?.groups ?? []).map(g => ({ value: g.id, label: g.name }))),
    groupId: ed.groupId,
    draft: computed(() => ed.lesson.value?.status === 'draft'),
    wordCount: computed(() => (ed.lesson.value ? wordsOf(ed.lesson.value).filter(w => w.isActive).length : 0)),
    nextNo,
    newLesson,
    newGroup,
    addingLesson,
    addingGroup,
    openLesson: () => { addingLesson.value = true },
    closeLesson: () => { addingLesson.value = false },
    openGroup: () => { addingGroup.value = true },
    closeGroup: () => { addingGroup.value = false },
    createLesson,
    createGroup,
    publish: ed.publish,
    busy: ed.busy,
  }
}

/** The form that adds one word. */
export function useEditWordForm() {
  const ed = useWordEditor()
  const duplicate = computed(() => {
    const found = ed.duplicateOf(ed.kanaPreview.value)
    if (!found) return ''
    const where = found.lesson.id === ed.lessonId.value ? 'bài này' : (found.lesson.kind === 'topic' ? found.lesson.title : `bài ${found.lesson.no}`)
    return `Đã có ở ${where}: ${kanaOfMarkup(found.word.markup)} (${found.word.meaning})`
  })
  return {
    form: ed.form,
    focusKey: ed.focusKey,
    noGroup: computed(() => ed.groupId.value === null),
    ready: computed(() => isKanaText(ed.kanaPreview.value) && !!ed.form.meaning.trim() && ed.groupId.value !== null),
    duplicate,
    busy: ed.busy,
    error: ed.error,
    notice: ed.notice,
    quizOn: computed({ get: () => ed.quiz.on, set: (v: boolean) => { ed.quiz.on = v } }),
    quizEvery: QUIZ_EVERY,
    untilQuiz: computed(() => QUIZ_EVERY - ed.quiz.since.length),
    submit: ed.addWord,
  }
}

/** The words of the lesson, each editable in place. */
export function useEditWordList() {
  const ed = useWordEditor()
  const groupName = (id: number) => ed.lesson.value?.groups.find(g => g.id === id)?.name ?? ''
  return {
    rows: computed(() => (ed.lesson.value ? wordsOf(ed.lesson.value) : []).map(w => ({
      word: w,
      kana: kanaOfMarkup(w.markup),
      group: groupName(w.groupId),
      kanji: w.markup.includes('{'),
    }))),
    editing: ed.editing,
    isEditing: (w: AdminWord) => ed.editing.value?.id === w.id,
    groupOptions: computed(() => (ed.lesson.value?.groups ?? []).map(g => ({ value: g.id, label: g.name }))),
    startEdit: ed.startEdit,
    cancelEdit: ed.cancelEdit,
    saveEdit: ed.saveEdit,
    toggleActive: ed.toggleActive,
    busy: ed.busy,
  }
}

/** The short quiz after every few new words: the meaning is shown, the romaji typed. */
export function useEditQuiz() {
  const ed = useWordEditor()
  return {
    quiz: ed.quiz,
    word: ed.quizWord,
    kana: computed(() => (ed.quizWord.value ? kanaOfMarkup(ed.quizWord.value.markup) : '')),
    left: computed(() => ed.quiz.queue.length),
    answer: ed.answerQuiz,
    next: ed.nextQuiz,
    stop: ed.stopQuiz,
  }
}
