export type ThemeChoice = 'system' | 'light' | 'dark'

/** Saved choice; nuxt.config.ts reads the same key in a head script, so the page does not flash before the app starts. */
const KEY = 'kd-theme'
const choice = ref<ThemeChoice>('system')
let loaded = false

function read(): ThemeChoice {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'light' || v === 'dark' ? v : 'system'
  }
  catch {
    return 'system'
  }
}

/** Light or dark colours: follows the device unless the learner picked one in the settings. */
export function useTheme() {
  if (!loaded) {
    loaded = true
    choice.value = read()
  }
  const theme = computed<ThemeChoice>({
    get: () => choice.value,
    set: (v) => {
      choice.value = v
      const root = document.documentElement
      if (v === 'system') delete root.dataset.theme
      else root.dataset.theme = v
      try {
        if (v === 'system') localStorage.removeItem(KEY)
        else localStorage.setItem(KEY, v)
      }
      catch { /* private mode: the choice lasts until the tab closes */ }
    },
  })
  const options = [
    { value: 'system' as const, label: 'Theo máy', note: 'Tự đổi theo cài đặt của máy' },
    { value: 'light' as const, label: 'Sáng', note: 'Nền xanh rất nhạt' },
    { value: 'dark' as const, label: 'Tối', note: 'Dễ chịu khi học buổi tối' },
  ]
  return { theme, options }
}
