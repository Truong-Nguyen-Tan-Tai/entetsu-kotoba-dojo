/** Splits a Vietnamese sentence with kana in it into runs for <JpMixed>. */
export function useJpMixed(props: { text: string }) {
  const runs = computed(() => splitJpRuns(props.text))
  return { runs }
}
