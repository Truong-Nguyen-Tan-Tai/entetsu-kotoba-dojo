/**
 * The shoji doors that open when the learner enters the app (docs/spec/04-door-animation.md).
 *
 * Shown on the first visit of the day (Vietnam time), unless turned off. The doors open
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

/** Decides once per page load whether to show the doors, and schedules their opening. */
async function start() {
  if (started) return
  started = true
  if (!shouldShow()) return
  try { localStorage.setItem(DAY_KEY, today()) } catch { /* storage blocked */ }
  await play(Promise.race([useMinna().load(), sleep(MAX_WAIT_MS)]))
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
    greeting: 'ようこそ',
    place: 'どうじょう へ',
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
  return { on, preview: () => play(sleep(GREET_MS)) }
}
