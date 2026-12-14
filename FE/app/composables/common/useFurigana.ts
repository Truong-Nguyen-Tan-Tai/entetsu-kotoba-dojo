/** Splits furigana markup ({漢字|かな}) into parts for <JpText>. */
export function useFurigana(props: { markup: string }) {
  const parts = computed(() => parseFurigana(props.markup))
  return { parts }
}
