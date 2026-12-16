import type { KanaSet } from '~/data/types'

/** The kana chart of the current script: tabs, cover during rounds, and picking characters to learn. */
export function useKanaBoard() {
  const kg = useKanaGame()
  const { game, ui, inRound } = kg
  const kana = useKana()
  const progress = useProgress()

  const layout = computed(() => kana.layouts[ui.tab])
  const hide = computed(() => inRound.value && !ui.open)
  const selecting = computed(() => ui.selecting && !inRound.value)
  const isTest = computed(() => game.value.m === 'test')
  const lessonChars = computed(() => (game.value.m === 'learn' && !selecting.value ? game.value.les.chars : []))
  /** The character just answered in a lesson, highlighted on the chart. */
  const hit = computed(() => {
    const g = game.value
    return g.m === 'learn' && g.ph === 'quiz' && g.pick ? g.q[g.qi]!.k : null
  })
  const done50 = computed(() => kana.all.filter(k => progress.kanaCount(k) >= GOAL).length)
  const note = computed(() => (selecting.value
    ? 'Chạm vào chữ để chọn lẻ, hoặc bấm mũi tên để chọn cả hàng ngang, bấm a/i/u… để chọn cả cột dọc. Có thể chọn ở nhiều tab.'
    : layout.value.note))
  /** Which header button to show: none during a test, "hide" during a round, else the selection toggle. */
  const headerButton = computed(() => (isTest.value && inRound.value ? 'none' : inRound.value ? (ui.open ? 'hide' : 'none') : 'select'))
  const gridColumns = computed(() => (selecting.value ? `40px repeat(${layout.value.cols},minmax(0,1fr))` : `repeat(${layout.value.cols},minmax(0,1fr))`))
  const coverText = computed(() => (game.value.m === 'learn'
    ? 'Cứ mở ra xem nếu bạn cần, bài học không tính điểm.'
    : 'Nếu tra bảng, điểm của lượt này chỉ còn một nửa.'))
  const tabs = computed(() => (Object.keys(kana.setInfo) as KanaSet[]).map(s => ({
    value: s, label: kana.setInfo[s][0], picked: ui.selection.filter(k => kana.item(k).set === s).length,
  })))

  function stateOf(k: string) {
    if (selecting.value && ui.selection.includes(k)) return 'pick'
    if (k === hit.value) return 'hit'
    return lessonChars.value.includes(k) ? 'lit' : ''
  }
  function press(k: string) {
    if (selecting.value) kg.toggleMany([k])
    else ui.detail = k
  }
  const rowLabel = (r: string[]) => `Chọn cả hàng ${r.filter(k => k !== '・').join(' ')}`
  const pickRow = (i: number) => kg.toggleMany(layout.value.rows[i]!)
  const pickCol = (j: number) => kg.toggleMany(layout.value.rows.map(r => r[j]).filter((k): k is string => !!k))

  return {
    ui, kana, layout, hide, selecting, isTest, done50, note, headerButton, gridColumns, coverText, tabs,
    columns: computed(() => kana.chartColumns[ui.tab]),
    name: computed(() => kana.name),
    total: kana.all.length,
    stateOf, press, rowLabel, pickRow, pickCol,
    toggleSelecting: () => { ui.selecting = !ui.selecting },
    clearSelection: () => { ui.selection = [] },
    memorize: kg.memorizeSelection,
    reveal: kg.reveal,
  }
}

/** One chart cell. */
export function useKanaCell(props: { k: string }) {
  const kana = useKana()
  const progress = useProgress()
  const item = computed(() => kana.item(props.k))
  const count = computed(() => progress.kanaCount(props.k))
  const wrongs = computed(() => progress.kanaStat(props.k).w)
  const flags = computed(() => ({ full: count.value >= GOAL, weak: progress.kanaWeak(props.k) }))
  return { item, count, wrongs, flags }
}

/** Dialog with a character's mnemonic, look-alikes and progress. */
export function useKanaDetail() {
  const { ui } = useKanaGame()
  const kana = useKana()
  const progress = useProgress()

  const k = computed(() => ui.detail)
  const item = computed(() => (k.value ? kana.item(k.value) : null))
  const tips = computed(() => (k.value ? kana.groups.filter(g => g.c.includes(k.value!)) : []))
  const count = computed(() => (k.value ? progress.kanaCount(k.value) : 0))
  const stat = computed(() => (k.value ? progress.kanaStat(k.value) : { s: 0, c: 0, w: 0 }))
  const summary = computed(() => {
    const s = stat.value
    if (!s.c && !s.w) return 'Chưa luyện chữ này.'
    return `Đúng ${s.c} lần · sai ${s.w} lần${k.value && progress.kanaWeak(k.value) ? ' · đang trong nhóm hay sai' : ''}`
  })
  const split = (s: string) => s.split('').join(' / ')
  const otherName = computed(() => kana.otherName)
  return { k, item, otherName, tips, count, summary, split, close: () => { ui.detail = null } }
}
