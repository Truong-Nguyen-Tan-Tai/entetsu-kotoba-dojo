/**
 * The account button at the right of the header (docs/spec/05-ui.md, section 2): the signed-in
 * learner's name, and a small menu with the settings and logging out. Closes on a click
 * outside, Escape, or moving to another page.
 */
export function useAppAccount() {
  const auth = useAuth()
  const route = useRoute()
  const root = useTemplateRef<HTMLElement>('root')
  const open = ref(false)
  const leaving = ref(false)

  const user = computed(() => auth.user)
  /** The nickname when they set one, else the full name. */
  const name = computed(() => user.value?.nickname || user.value?.fullName || '')

  function onClick(e: MouseEvent) {
    if (root.value && !root.value.contains(e.target as Node)) open.value = false
  }
  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape') open.value = false
  }
  function unlisten() {
    document.removeEventListener('click', onClick)
    document.removeEventListener('keydown', onKey)
  }
  watch(open, (o) => {
    if (o) {
      document.addEventListener('click', onClick)
      document.addEventListener('keydown', onKey)
    }
    else unlisten()
  })
  watch(() => route.fullPath, () => { open.value = false })
  onBeforeUnmount(unlisten)

  async function logout() {
    leaving.value = true
    await auth.logout()
  }

  return {
    user,
    name,
    open,
    toggle: () => { open.value = !open.value },
    leaving,
    logout,
  }
}
