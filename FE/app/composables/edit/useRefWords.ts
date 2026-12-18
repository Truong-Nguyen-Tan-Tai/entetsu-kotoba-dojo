/**
 * The owner's word list in the editor (docs/spec/07-content-editor.md, 7a+): search by
 * Vietnamese meaning, and check whether a typed kana is on the list. Answers are cached for
 * the session: the list changes only when it is imported again.
 */
import type { RefWords } from '~/data/types'

const cache = new Map<string, RefWords>()

async function get(query: { q: string } | { kana: string }): Promise<RefWords | null> {
  const key = JSON.stringify(query)
  const cached = cache.get(key)
  if (cached) return cached
  try {
    const found = await $fetch<RefWords>('/api/admin/ref-words', {
      query,
      onResponseError: ({ response }) => { if (response.status === 401) useAuth().expired() },
    })
    cache.set(key, found)
    return found
  } catch {
    // Only a help: when it fails the editor works as without it.
    return null
  }
}

export function useRefWords() {
  return {
    search: (q: string) => get({ q }),
    byKana: (kana: string) => get({ kana }),
  }
}
