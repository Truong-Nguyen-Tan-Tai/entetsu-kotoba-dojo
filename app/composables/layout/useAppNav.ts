/** Top navigation, and which section's stats the header shows. */
export function useAppNav() {
  const route = useRoute()
  const links = [
    { to: '/ja/kana', label: 'Luyện nhận mặt chữ' },
    { to: '/ja/vocab', label: 'Từ vựng' },
  ]
  const section = computed(() => route.meta.section)
  return { links, section }
}

/** Opens the section the learner used last. */
export async function useResumeSection() {
  const { data } = useProgress()
  await navigateTo(data.sec === 'vocab' ? '/ja/vocab' : '/ja/kana', { replace: true })
}
