/**
 * The welcome popup shown once, right after sign-up (docs/spec/05-ui.md, "Popup chào mừng"):
 * a picture on one side, the learner's welcome message and belt on the other.
 * It opens together with the doors' welcome, so it is there once they slide away.
 */
import type { AuthUser } from '~/composables/auth/useAuth'

interface Welcome {
  /** From `POST /api/auth/register`, `{name}` already filled in. */
  message: string
  level: string
  role: string
}

const welcome = ref<Welcome | null>(null)

/** After sign-up: open the popup. */
export function showWelcome(message: string, user: AuthUser) {
  welcome.value = { message, level: user.level, role: user.role }
}

function close() {
  welcome.value = null
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') close()
}

/** For <AuthWelcome>, placed once in app.vue. Closes on the button, a click outside, or Escape. */
export function useAuthWelcome() {
  watch(welcome, (w) => {
    if (w) document.addEventListener('keydown', onKey)
    else document.removeEventListener('keydown', onKey)
  })
  return {
    welcome: computed(() => welcome.value),
    close,
  }
}
