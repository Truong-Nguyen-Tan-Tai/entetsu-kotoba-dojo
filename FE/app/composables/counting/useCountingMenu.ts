import type { CountingLook } from '~/utils/countingGroups'
import { COUNTING_SECTIONS } from '~/utils/countingGroups'

const OTHER: CountingLook = { art: 'other' }
const LOOKS = new Map(COUNTING_SECTIONS.flatMap(s => Object.entries(s.groups)))

/**
 * Menu of the "Số đếm" topic (docs/spec/05-ui.md, 5.3): its groups as picture cards by section.
 * A group added in the editor under another name goes to the last section.
 */
export function useCountingMenu() {
  const vg = useVocabGame()

  const cards = computed(() => vg.groups.value.map((name, index) => ({
    index, name,
    look: LOOKS.get(name) ?? OTHER,
    done: vg.groupDone(index),
    count: `${vg.groupIds(index).length} từ`,
  })))
  const sections = computed(() => {
    const byName = new Map(cards.value.map(c => [c.name, c]))
    const known = COUNTING_SECTIONS.map(s => ({
      title: s.title,
      cards: Object.keys(s.groups).flatMap(n => byName.get(n) ?? []),
    }))
    return [...known, { title: 'Khác', cards: cards.value.filter(c => !LOOKS.has(c.name)) }].filter(s => s.cards.length)
  })
  return {
    sections,
    open: (index: number) => { vg.ui.sheet = index },
    openOptions: () => { vg.ui.opts = true },
  }
}

/** The dialog of one group: its readings as a table, as in the textbook, and the button that starts learning them. */
export function useCountingSheet() {
  const vg = useVocabGame()
  const minna = useMinna()

  const sheet = computed(() => {
    const index = vg.ui.sheet
    const name = index === null ? undefined : vg.groups.value[index]
    if (index === null || name === undefined) return null
    const ids = vg.groupIds(index)
    return {
      name,
      look: LOOKS.get(name) ?? OTHER,
      action: vg.groupDone(index) ? 'Học lại nhóm này' : 'Học nhóm này',
      count: `${ids.length} từ`,
      rows: ids.map((id) => {
        const w = minna.word(id)
        // The group's name already says what is counted: `1 quyển (sách, vở)` → `1 quyển`.
        return { id, meaning: w.vi.replace(/\s*\([^)]*\)$/, ''), markup: w.m, romaji: w.r, irregular: w.irregular, note: w.note }
      }),
    }
  })
  return {
    sheet,
    close: () => { vg.ui.sheet = null },
    learn: () => { if (vg.ui.sheet !== null) vg.startLearn(vg.ui.sheet) },
  }
}
