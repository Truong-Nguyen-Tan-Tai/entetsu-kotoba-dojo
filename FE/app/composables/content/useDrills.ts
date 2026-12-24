import type { ApiDrills, ApiDrillSentence, ApiDrillVerb } from '~/data/types'
import { SHOW_KANJI } from './useMinna'

/**
 * The drills of the "Ngữ pháp" page (docs/spec/07-content-editor.md, "7c-2, 7c-3"), from
 * `GET /api/drills`: verbs to conjugate, patterns by form, sentences by lesson. Loaded once,
 * when the page opens; the backend fills them from the files in `dictionary/` (`drill:import`).
 */
const status = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
const data = shallowRef<ApiDrills>({ verbs: [], forms: [], lessons: [] })
const byKana = shallowRef(new Map<string, ApiDrillVerb>())
let pending: Promise<void> | null = null

/** While kanji are hidden (`SHOW_KANJI`, as in `useMinna`), the markup is kana only; the data keeps its kanji. */
function withoutKanji(d: ApiDrills): ApiDrills {
  if (SHOW_KANJI) return d
  const sentence = (s: ApiDrillSentence) => ({ ...s, jp: kanaOfMarkup(s.jp) })
  return {
    verbs: d.verbs.map(v => ({ ...v, masu: v.kana })),
    forms: d.forms.map(f => ({ ...f, patterns: f.patterns.map(p => ({ ...p, sentences: p.sentences.map(sentence) })) })),
    lessons: d.lessons.map(l => ({ ...l, sentences: l.sentences.map(sentence) })),
  }
}

/** Loads the drills once; after an error, calling it again retries. */
function load(): Promise<void> {
  if (status.value === 'ready') return Promise.resolve()
  pending ??= (async () => {
    status.value = 'loading'
    try {
      data.value = withoutKanji(await $fetch<ApiDrills>('/api/drills', {
        // The session ended while the app was open: sign in again.
        onResponseError: ({ response }) => { if (response.status === 401) useAuth().expired() },
      }))
      byKana.value = new Map(data.value.verbs.map(v => [v.kana, v]))
      status.value = 'ready'
    } catch {
      status.value = 'error'
    } finally {
      pending = null
    }
  })()
  return pending
}

/** Read access to the drills; getters, so read the properties when needed instead of destructuring them once. */
export function useDrills() {
  return {
    get status() { return status.value },
    load,
    get verbs() { return data.value.verbs },
    get forms() { return data.value.forms },
    get lessons() { return data.value.lessons },
    verb: (kana: string) => byKana.value.get(kana)!,
  }
}
