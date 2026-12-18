/**
 * The settings screen: the account, colours, time limit per question, entrance doors.
 * The settings are stored in this browser until phase 1c.
 */
export function useSettings() {
  const { theme, options: themes } = useTheme()
  const { options: limits, seconds } = useTimeLimit()
  const door = useDoorSetting()
  const auth = useAuth()
  const leaving = ref(false)
  async function logout() {
    leaving.value = true
    await auth.logout()
  }
  return {
    account: computed(() => auth.user),
    leaving,
    logout,
    theme,
    themes,
    limits,
    seconds,
    doorOn: door.on,
    previewDoor: door.preview,
  }
}
