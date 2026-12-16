/** Top navigation, and which section's stats the header shows. */
export function useAppNav() {
  const route = useRoute()
  const links = [
    { to: '/ja/hiragana', label: 'Hiragana' },
    { to: '/ja/katakana', label: 'Katakana' },
    { to: '/ja/vocab', label: 'Từ vựng' },
  ]
  const section = computed(() => route.meta.section)
  const isKana = computed(() => section.value === 'hira' || section.value === 'kata')
  return { links, section, isKana }
}

/** Opens the section the learner used last. */
export async function useResumeSection() {
  const { data } = useProgress()
  const to = data.sec === 'vocab' ? '/ja/vocab' : data.sec === 'hira' ? '/ja/hiragana' : '/ja/katakana'
  await navigateTo(to, { replace: true })
}
