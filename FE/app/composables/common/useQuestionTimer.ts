/**
 * The per-question countdown, shared by every mode of both sections.
 *
 * A game describes what should be timed as a `TimerSpec` and calls `apply()`
 * whenever that changes. The countdown restarts only when the key changes, so
 * re-applying the same question keeps its remaining time.
 */
export interface TimerSpec {
  key: string
  ms: number
  /** false: stop the countdown where it is (the question was answered). */
  running: boolean
  onExpire: () => void
}

interface Countdown {
  key: string
  t0: number
  ms: number
  /** When it stopped (answered or expired); null while running. */
  stop: number | null
  onExpire: () => void
}

const current = shallowRef<Countdown | null>(null)
const now = ref(Date.now())
let interval: ReturnType<typeof setInterval> | undefined
/** While held (a dialog is open), no countdown runs; `heldKey` is the one to resume. */
let held = false
let heldKey: string | null = null

function clearTick() {
  clearInterval(interval)
  interval = undefined
}

function remaining(c: Countdown) {
  return c.ms - ((c.stop ?? now.value) - c.t0)
}

function tick() {
  const c = current.value
  if (!c || c.stop !== null) return clearTick()
  now.value = Date.now()
  if (remaining(c) <= 0) {
    current.value = { ...c, stop: c.t0 + c.ms }
    clearTick()
    c.onExpire()
  }
}

function arm(key: string, ms: number, onExpire: () => void) {
  const c = current.value
  if (!ms) {
    if (c && c.key !== key) current.value = null
    return
  }
  if (!c || c.key !== key) {
    now.value = Date.now()
    current.value = { key, t0: now.value, ms, onExpire, stop: held ? now.value : null }
    if (held) heldKey = key
  }
  if (current.value!.stop === null && !interval) interval = setInterval(tick, 200)
  tick()
}

function freeze(key: string) {
  const c = current.value
  if (c && c.key === key && c.stop === null) current.value = { ...c, stop: Date.now() }
}

function hold() {
  held = true
  const c = current.value
  if (!c || c.stop !== null) return
  heldKey = c.key
  freeze(c.key)
  clearTick()
}

/** Resumes the held countdown with the time it had left. */
function release() {
  held = false
  const c = current.value
  if (c && c.key === heldKey && c.stop !== null) {
    now.value = Date.now()
    current.value = { ...c, t0: c.t0 + now.value - c.stop, stop: null }
    if (!interval) interval = setInterval(tick, 200)
  }
  heldKey = null
}

function reset() {
  held = false
  heldKey = null
  current.value = null
  clearTick()
}

export function useQuestionTimer() {
  return {
    apply(spec: TimerSpec | null) {
      if (!spec) return reset()
      if (spec.running) arm(spec.key, spec.ms, spec.onExpire)
      else freeze(spec.key)
    },
    reset, hold, release,
    /** What the bar for `key` should show; `ms` is the full time when it has not started. */
    view(key: string, ms: number) {
      const c = current.value
      const has = c?.key === key
      const total = has ? c!.ms : ms
      if (!total) return null
      const left = has ? Math.max(0, remaining(c!)) : total
      return { fraction: left / total, left, expired: has && left <= 0 }
    },
  }
}
