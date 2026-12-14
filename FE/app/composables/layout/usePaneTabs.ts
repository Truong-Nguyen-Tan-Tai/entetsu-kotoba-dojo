export type Pane = 'play' | 'board'

/** On narrow screens, switches between the practice pane and the reference pane. */
export function usePaneTabs(pane: Ref<Pane>, props: { playLabel: string, boardLabel: string }) {
  const tabs = computed(() => [
    { value: 'play' as const, label: props.playLabel },
    { value: 'board' as const, label: props.boardLabel },
  ])
  function pick(v: Pane) {
    pane.value = v
    window.scrollTo(0, 0)
  }
  return { tabs, pick }
}
