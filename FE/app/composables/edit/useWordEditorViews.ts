/** View logic of the editor screens "Nhập từ mới", "Nhập số đếm" and "Nhập mẫu câu" (`pages/admin/`, `components/edit/`). */
import type { AdminWord, RefWord } from '~/data/types'
import { MAX_EXAMPLES } from './usePatternEditor'
import { QUIZ_EVERY, wordsOf } from './useWordEditor'

/** The page: loads the lessons, and on leaving reloads learners' vocabulary if it changed. */
export function useEditWordsPage() {
  const ed = useWordEditor()
  onMounted(() => { void ed.load('words') })
  onBeforeUnmount(ed.leave)
  return {
    status: ed.status,
    lesson: ed.lesson,
    quizzing: computed(() => !!ed.quizWord.value),
    retry: () => ed.load('words'),
  }
}

/**
 * "Nhập số đếm" (`pages/admin/counting.vue`, spec 07, 7b): the "Số đếm" topic, created on
 * first use. The meaning box is filled with the next item of the group (`ngày 5`), which
 * stays editable: a meaning typed by hand is never replaced.
 */
export function useEditCountingPage() {
  const ed = useWordEditor()
  onMounted(() => { void ed.load('counting') })
  onBeforeUnmount(ed.leave)

  const suggestion = computed(() => {
    const group = ed.lesson.value?.groups.find(g => g.id === ed.groupId.value)
    return group ? suggestCountingMeaning(group.name, group.words.filter(w => w.isActive).map(w => w.meaning)) : ''
  })
  let filled = ''
  watch(suggestion, (s) => {
    if (ed.form.meaning.trim() && ed.form.meaning !== filled) return
    ed.form.meaning = s
    filled = s
  }, { immediate: true })

  return {
    status: ed.status,
    topic: ed.countingTopic,
    quizzing: computed(() => !!ed.quizWord.value),
    retry: () => ed.load('counting'),
    create: ed.createCounting,
    busy: ed.busy,
    error: ed.error,
    isAdmin: computed(() => useAuth().user?.role === 'admin'),
  }
}

/** Wait this long after the last key before asking the word list. */
const LOOKUP_DELAY_MS = 250

/**
 * Calls `fn` with the latest value of `source`, once it has not changed for a moment, and
 * keeps only the answer for that latest value.
 */
function useDelayedLookup<T, R>(source: Ref<T>, fn: (value: T) => Promise<R | null>, skip: (value: T) => boolean) {
  const result = ref<R | null>(null) as Ref<R | null>
  let timer: ReturnType<typeof setTimeout> | undefined
  watch(source, (value) => {
    clearTimeout(timer)
    result.value = null
    if (skip(value)) return
    timer = setTimeout(async () => {
      const res = await fn(value)
      if (source.value === value) result.value = res
    }, LOOKUP_DELAY_MS)
  }, { immediate: true })
  onBeforeUnmount(() => clearTimeout(timer))
  return result
}

/**
 * The romaji box: what the typed romaji gives as kana and, with `check`, whether that kana
 * is on the owner's word list (docs/spec/07-content-editor.md, 7a+, G3). Only a help.
 */
export function useEditKanaInput(
  romaji: Ref<string | undefined>,
  katakana: Ref<boolean | undefined>,
  props: { check?: boolean },
) {
  const kana = computed(() => romajiToKana((romaji.value ?? '').trim(), !!katakana.value))
  const found = useDelayedLookup(kana, k => useRefWords().byKana(k), k => !props.check || !isKanaText(k))
  return {
    kana,
    /** Letters left over that are not kana yet (`k`, `ky`): the word is not finished. */
    unfinished: computed(() => !!kana.value && !isKanaText(kana.value)),
    /** `Công ty (N5)`, when the kana is on the list. */
    listed: computed(() => (found.value?.words ?? []).map(w => `${w.meaning} (${w.level})`).join(' · ')),
    toggle: () => { katakana.value = !katakana.value },
  }
}

/** "Tìm theo nghĩa" above the new word form (spec 07, 7a+): pick a word of the list. */
export function useEditRefSearch() {
  const ed = useWordEditor()
  const q = ref('')
  const found = useDelayedLookup(q, text => useRefWords().search(text.trim()), text => !text.trim())
  return {
    q,
    loaded: computed(() => found.value?.loaded !== false),
    searched: computed(() => !!found.value),
    words: computed(() => found.value?.words ?? []),
    /** Fills the form with the word (kana in the romaji box, which keeps kana as it is). */
    use: (w: RefWord) => {
      ed.form.romaji = w.kana
      ed.form.katakana = false
      ed.form.meaning = w.meaning
      ed.meaningFocus.value++
      q.value = ''
    },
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

  /** Which name is being edited, and the text typed. One at a time; adding closes it. */
  const renaming = ref<'lesson' | 'group' | null>(null)
  const renameText = ref('')
  const currentGroup = computed(() => ed.lesson.value?.groups.find(g => g.id === ed.groupId.value) ?? null)

  function openRename(what: 'lesson' | 'group') {
    renameText.value = (what === 'lesson' ? ed.lesson.value?.title : currentGroup.value?.name) ?? ''
    renaming.value = what
    addingLesson.value = false
    addingGroup.value = false
  }

  async function saveRename() {
    const text = renameText.value.trim()
    if (!text || !renaming.value) return
    await (renaming.value === 'lesson' ? ed.renameLesson(text) : ed.renameGroup(text))
    if (!ed.error.value) renaming.value = null
  }
  // Another lesson or group chosen: the box would rename the wrong one.
  watch([ed.lessonId, ed.groupId], () => { renaming.value = null })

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
    openLesson: () => { addingLesson.value = true; renaming.value = null },
    closeLesson: () => { addingLesson.value = false },
    openGroup: () => { addingGroup.value = true; renaming.value = null },
    closeGroup: () => { addingGroup.value = false },
    renaming,
    renameText,
    /** The "Số đếm" topic is found by its title (spec 07, 7b), so it keeps it. */
    canRenameLesson: computed(() => !!ed.lesson.value && ed.lesson.value.kind === 'lesson'),
    canRenameGroup: computed(() => !!currentGroup.value),
    openRename,
    closeRename: () => { renaming.value = null },
    saveRename,
    createLesson,
    createGroup,
    publish: ed.publish,
    busy: ed.busy,
    /** New lessons and publishing are for admins only, also while the editor is open to all. */
    isAdmin: computed(() => useAuth().user?.role === 'admin'),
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
    meaningFocus: ed.meaningFocus,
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

/** The words of the lesson (deleted ones left out): a click on a row edits it in place. */
export function useEditWordList() {
  const ed = useWordEditor()
  const groupName = (id: number) => ed.lesson.value?.groups.find(g => g.id === id)?.name ?? ''
  return {
    rows: computed(() => (ed.lesson.value ? wordsOf(ed.lesson.value) : []).filter(w => w.isActive).map(w => ({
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
    removeWord: ed.removeWord,
    busy: ed.busy,
    /** Deleting words is for admins only. */
    isAdmin: computed(() => useAuth().user?.role === 'admin'),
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

/** "Nhập mẫu câu" (`pages/admin/patterns.vue`, spec 07, 7c): a new lesson clears the form. */
export function useEditPatternsPage() {
  const ed = useWordEditor()
  const pe = usePatternEditor()
  onMounted(() => { void ed.load('words') })
  onBeforeUnmount(() => {
    ed.leave()
    pe.resetForm()
  })
  watch(ed.lessonId, () => pe.resetForm())
  return { status: ed.status, lesson: ed.lesson, retry: () => ed.load('words') }
}

/** The form that adds or edits one pattern. */
export function useEditPatternForm() {
  const ed = useWordEditor()
  const pe = usePatternEditor()
  return {
    form: pe.form,
    focusKey: pe.focusKey,
    structureKana: pe.structureKana,
    /** Letters left that are not kana or a placeholder yet. */
    structureBad: computed(() => !!pe.structureKana.value && !isPatternText(pe.structureKana.value)),
    editing: computed(() => pe.form.id !== null),
    canAddExample: computed(() => pe.form.examples.length < MAX_EXAMPLES),
    ready: pe.ready,
    busy: ed.busy,
    error: ed.error,
    notice: ed.notice,
    save: pe.save,
    cancel: pe.resetForm,
    addExample: pe.addExample,
    removeExample: pe.removeExample,
  }
}

/** The patterns of the lesson, hidden ones faded. */
export function useEditPatternList() {
  const ed = useWordEditor()
  const pe = usePatternEditor()
  return {
    patterns: computed(() => ed.lesson.value?.patterns ?? []),
    edit: pe.edit,
    toggleActive: pe.toggleActive,
    busy: ed.busy,
    /** Hiding patterns is for admins only. */
    isAdmin: computed(() => useAuth().user?.role === 'admin'),
  }
}
