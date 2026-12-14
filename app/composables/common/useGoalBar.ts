/** Width, colour tier and tooltip of a progress bar toward GOAL right answers. */
export function useGoalBar(props: { count: number }) {
  const width = computed(() => Math.min(100, props.count / GOAL * 100) + '%')
  const tier = computed(() => `t-${goalTier(props.count)}`)
  const title = computed(() => `${Math.min(props.count, GOAL)}/${GOAL} lần đúng`)
  return { width, tier, title }
}
