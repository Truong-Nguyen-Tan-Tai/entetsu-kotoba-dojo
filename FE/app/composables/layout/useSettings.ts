/** The settings screen: colours, time limit per question, entrance doors. Stored in this browser until phase 1c. */
export function useSettings() {
  const { theme, options: themes } = useTheme()
  const { options: limits, seconds } = useTimeLimit()
  const door = useDoorSetting()
  return { theme, themes, limits, seconds, doorOn: door.on, previewDoor: door.preview }
}
