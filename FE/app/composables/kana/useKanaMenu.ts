import type { KanaLesson, KanaSet } from '~/data/types'
import { ROUND_SIZE, type KanaMode } from './useKanaGame'

/** Header chips of the kana section. */
export function useKanaStats() {
  const { game } = useKanaGame()
  const kana = useKana()
  const progress = useProgress()
  const score = computed(() => {
    const g = game.value
    if ((g.m === 'fill' || g.m === 'match' || g.m === 'test') && g.done) return g.score
    return g.m === 'match' ? Math.round(g.score) : 0
  })
  const best = computed(() => progress.kanaRecords(kana.script).best)
  const weakCount = computed(() => kana.all.filter(progress.kanaWeak).length)
  return { score, best, weakCount }
}

const MODES: { value: KanaMode, title: string, desc: string }[] = [
  { value: 'learn', title: 'Học từ đầu', desc: 'Chưa nhớ chữ nào? Bắt đầu ở đây, mỗi bài khoảng 5 chữ.' },
  { value: 'fill', title: 'Điền phát âm', desc: 'Gõ romaji dưới mỗi chữ. Khó hơn nhưng nhớ lâu hơn.' },
  { value: 'match', title: 'Ghép cặp', desc: 'Một cột chữ, một cột phát âm, 5 cặp mỗi lượt.' },
  { value: 'test', title: 'Kiểm tra', desc: 'Kiểm tra toàn bộ bảng chữ, trộn ghép, điền âm và chọn.' },
]

/** Start screen of the kana section: mode cards, set filter, start buttons. */
export function useKanaIdle() {
  const kg = useKanaGame()
  const kana = useKana()
  const progress = useProgress()
  const size = computed(() => kg.pool().length)
  const weak = computed(() => kana.all.filter(progress.kanaWeak))
  const last = computed(() => progress.kanaRecords(kana.script).test)
  const lastPct = computed(() => (last.value ? Math.round(last.value.ok / last.value.n * 100) : 0))
  const tlim = computed(() => progress.data.tlim || 0)
  return {
    name: computed(() => kana.name),
    otherName: computed(() => kana.otherName),
    modes: MODES,
    ui: kg.ui,
    size,
    weak,
    last,
    lastPct,
    tlim,
    roundSize: ROUND_SIZE,
    startRound: kg.newRound,
    startFull: kg.fullRound,
    startTest: kg.startTest,
    reviewWeak: () => kg.startRound(progress.sampleKana(weak.value, ROUND_SIZE)),
  }
}

/** Set filter buttons (basic, dakuten, handakuten, yōon). */
export function useKanaSetPicker() {
  const { ui, toggleSet } = useKanaGame()
  const { setInfo } = useKana()
  const sets = computed(() => (Object.keys(setInfo) as KanaSet[]).map(s => ({
    value: s, label: setInfo[s][0], count: setInfo[s][1], on: ui.sets.has(s),
  })))
  return { sets, toggleSet }
}

/** Lesson list of "Học từ đầu", grouped by step. */
export function useKanaLessonList() {
  const { learnById, nextLesson } = useKanaGame()
  const kana = useKana()
  const { data } = useProgress()

  const next = computed(() => nextLesson())
  const doneCount = computed(() => kana.lessons.filter(l => data.done[l.id]).length)
  const preview = (l: KanaLesson) => l.chars.slice(0, 5).join(' ') + (l.chars.length > 5 ? ' …' : '')
  /** Long yōon lessons show one character per base. */
  const label = (l: KanaLesson) => (l.chars.length > 5 ? l.chars.filter((_, i) => i % 3 === 0).join(' ') + ' …' : l.chars.join(' '))
  const status = (l: KanaLesson) => (data.done[l.id] ? 'done' : next.value === l ? 'next' : '')
  const note = (l: KanaLesson) => (data.done[l.id] ? 'Đã học' : next.value === l ? 'Bài tiếp theo' : l.chars.length + ' chữ')
  const steps = computed(() => (Object.keys(kana.setSteps) as KanaSet[]).map(s => ({
    set: s, title: kana.setSteps[s], lessons: kana.lessons.filter(l => l.set === s),
  })))
  return { next, doneCount, total: kana.lessons.length, steps, preview, label, status, note, learnById }
}
