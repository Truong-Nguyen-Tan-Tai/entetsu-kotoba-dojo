import type { AuthUser } from '~/composables/auth/useAuth'

/**
 * The shoji doors that open when the learner enters the app (docs/spec/04-door-animation.md).
 *
 * Shown to a signed-in learner on the first visit of the day (Vietnam time), with their
 * name, unless turned off; and right after sign-up, with their welcome message (then the welcome popup,
 * useWelcome, shows under them). The doors open
 * once the vocabulary has loaded, or after MAX_WAIT_MS at the latest; any click or key
 * opens them at once. With "reduce motion" on, they fade instead of sliding.
 * Add `?door` to the address to show them again (for checking the animation).
 */

/** Day the doors were last shown, as YYYY-MM-DD in Vietnam time. */
const DAY_KEY = 'kd-door-last'
/** '1' turns the doors off (settings screen). From phase 1c it moves to user_settings. */
const OFF_KEY = 'kd-door-off'

/** The greeting shows on the closed doors for at least this long. */
const GREET_MS = 500
/** The doors open by this time even if data is still loading. */
const MAX_WAIT_MS = 1500
/** Must match the CSS transition times in DojoDoor.vue. */
const SLIDE_MS = 800
const FADE_MS = 300

type Phase = 'closed' | 'opening' | 'gone'

const phase = ref<Phase>('gone')
const reduced = ref(false)
/** The two lines on the doors. A long second line (a welcome message) wraps in a smaller font. */
const line1 = ref('ようこそ')
const line2 = ref('どうじょう へ')
const long = ref(false)
/** The learner's belt under the greeting (docs/spec/05-ui.md, "Đai theo trình độ"); none on the plain welcome. */
const belt = ref<{ level: string, role: string } | null>(null)
let started = false

function readOff(): boolean {
  try { return localStorage.getItem(OFF_KEY) === '1' } catch { return false }
}
const off = ref(false)

const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date())
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms))

function shouldShow(): boolean {
  try {
    if (new URL(location.href).searchParams.has('door')) return true
    if (localStorage.getItem(OFF_KEY) === '1') return false
    return localStorage.getItem(DAY_KEY) !== today()
  } catch {
    return false // storage blocked: skip the doors rather than show them on every visit
  }
}

function open() {
  if (phase.value === 'gone') return
  if (phase.value === 'opening') {
    // A second click or key while they slide: finish now.
    phase.value = 'gone'
    return
  }
  phase.value = 'opening'
  setTimeout(() => { phase.value = 'gone' }, reduced.value ? FADE_MS : SLIDE_MS)
}

function onKey() {
  open()
}

watch(phase, (p) => {
  if (p === 'gone') document.removeEventListener('keydown', onKey)
})

function markShown() {
  try { localStorage.setItem(DAY_KEY, today()) } catch { /* storage blocked */ }
}

/** Data the page below needs: the doors wait for it, at most MAX_WAIT_MS. */
const pageReady = () => Promise.race([useMinna().load(), sleep(MAX_WAIT_MS)])

/** Greets a signed-in learner by name, on their first visit of the day. */
async function greet(user: AuthUser) {
  if (!shouldShow()) return
  markShown()
  show(user)
  await play(pageReady())
}

/**
 * Decides once per page load whether to show the doors. Nobody signed in yet:
 * the sign-in page greets them after they sign in (`greetSignIn`).
 */
async function start() {
  if (started) return
  started = true
  const auth = useAuth()
  await auth.ready()
  if (auth.user) await greet(auth.user)
}

/** After signing in: the doors, if today's have not been shown yet. */
export function greetSignIn(user: AuthUser) {
  void greet(user)
}

/** The short greeting, by name, with the learner's belt. */
function show(user: AuthUser) {
  line2.value = `Chào ${user.greetingName}`
  long.value = false
  belt.value = { level: user.level, role: user.role }
}

/** After sign-up: always the doors, with the learner's welcome message (docs/spec/04-door-animation.md). */
export function greetNewUser(message: string, user: AuthUser) {
  markShown()
  line2.value = message
  long.value = true
  belt.value = { level: user.level, role: user.role }
  void play(pageReady())
}

/** Closes the doors, shows the greeting, and opens them once `ready` has settled. */
async function play(ready: Promise<unknown>) {
  if (phase.value !== 'gone') return
  reduced.value = matchMedia('(prefers-reduced-motion: reduce)').matches
  phase.value = 'closed'
  document.addEventListener('keydown', onKey)
  await Promise.all([sleep(GREET_MS), ready])
  open()
}

/** For <DojoDoor>, placed once in app.vue. */
export function useDojoDoor() {
  onMounted(start)
  return {
    shown: computed(() => phase.value !== 'gone'),
    opening: computed(() => phase.value === 'opening'),
    reduced,
    line1,
    line2,
    long,
    belt,
    skip: open,
  }
}

/** The settings screen: turn the doors on or off, and watch them once. */
export function useDoorSetting() {
  off.value = readOff()
  const on = computed({
    get: () => !off.value,
    set: (v: boolean) => {
      off.value = !v
      try {
        if (v) localStorage.removeItem(OFF_KEY)
        else localStorage.setItem(OFF_KEY, '1')
      }
      catch { /* storage blocked */ }
    },
  })
  function preview() {
    const user = useAuth().user
    if (user) show(user)
    void play(sleep(GREET_MS))
  }
  return { on, preview }
}
