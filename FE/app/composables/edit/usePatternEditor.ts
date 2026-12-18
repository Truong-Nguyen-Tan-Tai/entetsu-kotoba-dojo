/**
 * "Nhập mẫu câu" (docs/spec/07-content-editor.md, 7c): sentence patterns of the lesson chosen
 * in `useWordEditor`, with their examples. Module state, like the word editor.
 */
import type { AdminPattern } from '~/data/types'
import { editorApi, editorRun, markChanged } from './useWordEditor'

/** At most this many examples per pattern (as the backend). */
export const MAX_EXAMPLES = 10

interface ExampleForm { romaji: string, katakana: boolean, vi: string }

const blankExample = (): ExampleForm => ({ romaji: '', katakana: false, vi: '' })

/** The pattern being added (`id` null) or edited. Examples are typed in romaji. */
const form = reactive({ id: null as number | null, structure: '', meaning: '', note: '', examples: [blankExample()] })
/** Bumped to mount the structure box again, which focuses it. */
const focusKey = ref(0)

function resetForm() {
  Object.assign(form, { id: null, structure: '', meaning: '', note: '', examples: [blankExample()] })
  focusKey.value++
}

const structureKana = computed(() => structureToKana(form.structure.trim()))
const exampleKana = (e: ExampleForm) => romajiToKana(e.romaji.trim(), e.katakana)
/** Examples with something typed; an empty row is left out. */
const filledExamples = computed(() => form.examples.filter(e => e.romaji.trim() || e.vi.trim()))

const ready = computed(() => isPatternText(structureKana.value) && !!form.meaning.trim()
  && filledExamples.value.every(e => isKanaText(exampleKana(e)) && !!e.vi.trim()))

/** Puts a saved pattern in its lesson, replacing the old copy. */
function place(saved: AdminPattern) {
  const list = useWordEditor().lesson.value?.patterns
  if (!list) return
  const i = list.findIndex(p => p.id === saved.id)
  if (i >= 0) list.splice(i, 1, saved)
  else list.push(saved)
}

const save = () => editorRun(async () => {
  const ed = useWordEditor()
  const lesson = ed.lesson.value
  if (!lesson || !ready.value) return
  const body = {
    structure: structureKana.value,
    meaning: form.meaning.trim(),
    note: form.note.trim(),
    examples: filledExamples.value.map(e => ({ jp: exampleKana(e), vi: e.vi.trim() })),
  }
  const saved = form.id === null
    ? await editorApi<AdminPattern>('/patterns', { method: 'POST', body: { lessonId: lesson.id, ...body } })
    : await editorApi<AdminPattern>(`/patterns/${form.id}`, { method: 'PATCH', body })
  place(saved)
  if (lesson.status === 'published') markChanged()
  ed.notice.value = `Đã lưu ${saved.structure}`
  resetForm()
})

/** Loads a pattern into the form; its kana stays as it is in the romaji boxes. */
function edit(p: AdminPattern) {
  Object.assign(form, {
    id: p.id,
    structure: p.structure,
    meaning: p.meaning,
    note: p.note ?? '',
    examples: p.examples.length ? p.examples.map(e => ({ romaji: e.jp, katakana: false, vi: e.vi })) : [blankExample()],
  })
  focusKey.value++
}

const toggleActive = (p: AdminPattern) => editorRun(async () => {
  const saved = await editorApi<AdminPattern>(`/patterns/${p.id}`, { method: 'PATCH', body: { isActive: !p.isActive } })
  place(saved)
  if (useWordEditor().lesson.value?.status === 'published') markChanged()
})

export function usePatternEditor() {
  return {
    form,
    focusKey,
    structureKana,
    ready,
    save,
    edit,
    toggleActive,
    resetForm,
    addExample: () => { if (form.examples.length < MAX_EXAMPLES) form.examples.push(blankExample()) },
    removeExample: (i: number) => {
      form.examples.splice(i, 1)
      if (!form.examples.length) form.examples.push(blankExample())
    },
  }
}
