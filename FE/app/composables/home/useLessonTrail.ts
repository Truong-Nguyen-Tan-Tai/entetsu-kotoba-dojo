/** Lessons on one stretch of the road. */
const STAGE = 5
/** Up to this many lessons away the samurai slides along the road; further, it teleports. */
const SLIDE_MAX = 3
/** Where the stops sit on the picture, in % of its width and height: wide screens, then phones (HomeScene). */
const SPOTS = [
  { x: 14.3, y: 86.6, px: 19.6, py: 89.3 },
  { x: 32.3, y: 76.7, px: 49.2, py: 90.4 },
  { x: 51.4, y: 82.4, px: 77.7, py: 80.7 },
  { x: 68, y: 65.2, px: 59.8, py: 65.6 },
  { x: 81.7, y: 52.9, px: 80.5, py: 48.9 },
]

interface Point { x: number, y: number }

/** The way along the road drawn in `scene` between two points, all in % of the picture. */
function roadBetween(scene: Element, from: Point, to: Point): Point[] {
  const svg = [...scene.querySelectorAll('svg')].find(s => s.querySelector('.road') && s.getClientRects().length)
  const road = svg?.querySelector<SVGPathElement>('.road')
  const m = road?.getCTM()
  if (!svg || !road || !m) return [from, to]
  const { width, height } = svg.getBoundingClientRect()
  const len = road.getTotalLength()
  const pts = Array.from({ length: 121 }, (_, i) => {
    const p = road.getPointAtLength(len * i / 120).matrixTransform(m)
    return { x: p.x / width * 100, y: p.y / height * 100 }
  })
  const nearest = (q: Point) => {
    const far = pts.map(p => Math.hypot((p.x - q.x) * width, (p.y - q.y) * height))
    return far.indexOf(Math.min(...far))
  }
  const a = nearest(from), b = nearest(to)
  const way = pts.slice(Math.min(a, b) + 1, Math.max(a, b))
  return [from, ...(a > b ? way.reverse() : way), to]
}

/** The road of textbook lessons on the home screen; topics such as "Số đếm" are not on it. */
export function useLessonTrail() {
  const minna = useMinna()
  const vg = useVocabGame()

  const nos = computed(() => Object.values(minna.lessons).filter(l => l.kind !== 'topic').map(l => l.no).sort((a, b) => a - b))
  const stages = computed(() => Math.ceil(nos.value.length / STAGE))
  /** The stretch with the lesson being learned; with a topic chosen, the one with the first lesson not finished. */
  const home = computed(() => {
    const now = nos.value.indexOf(vg.lessonNo.value)
    const at = now >= 0 ? now : nos.value.findIndex(no => !vg.lessonDone(no))
    return Math.floor(Math.max(0, at) / STAGE)
  })
  const picked = ref<number | null>(null)
  const stage = computed(() => Math.min(picked.value ?? home.value, Math.max(0, stages.value - 1)))
  const shown = computed(() => nos.value.slice(stage.value * STAGE, (stage.value + 1) * STAGE))

  /** The samurai on the podium, at the lesson being learned. */
  const runner = ref<HTMLElement | null>(null)
  const sliding = ref(false)

  const spots = computed(() => shown.value.map((no, i) => {
    const p = SPOTS[i]!
    const now = no === vg.lessonNo.value
    const done = vg.lessonDone(no)
    const title = minna.lessons[no]!.title
    return {
      no, title,
      current: now,
      // The stop stays in sight until the samurai stands on it.
      state: now && !sliding.value ? 'now' : done ? 'done' : '',
      mark: done && !now ? '✓' : String(no),
      label: `Bài ${no}: ${title}${now ? ', đang học' : done ? ', đã học xong' : ''}`,
      style: { '--x': p.x + '%', '--y': p.y + '%', '--px': p.px + '%', '--py': p.py + '%' },
    }
  }))

  // The old place is read before the page updates, so choosing again mid-slide goes on from there.
  watch(vg.lessonNo, async (no, old) => {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return
    const place = (el: HTMLElement): Point => {
      const box = el.offsetParent
      return { x: el.offsetLeft / (box?.clientWidth || 1) * 100, y: el.offsetTop / (box?.clientHeight || 1) * 100 }
    }
    const before = runner.value
    const from = before && place(before)
    before?.getAnimations().forEach(a => a.cancel())
    sliding.value = true
    await nextTick()
    const el = runner.value
    const scene = el?.offsetParent
    if (!el || !scene) { sliding.value = false; return }

    const to = place(el)
    const far = Math.abs(nos.value.indexOf(no) - nos.value.indexOf(old)) > SLIDE_MAX
    const css = (p: Point) => ({ left: p.x + '%', top: p.y + '%' })
    let go: Animation
    if (from && !far) {
      const way = roadBetween(scene, from, to)
      go = el.animate(way.map(css), { duration: Math.min(1100, 450 + way.length * 7), easing: 'ease-in-out' })
    }
    else if (from) {
      // Teleport: shrink away here, appear there.
      go = el.animate([
        { ...css(from), scale: 1, opacity: 1 },
        { ...css(from), scale: .3, opacity: 0, offset: .45 },
        { ...css(to), scale: .3, opacity: 0, offset: .45 },
        { ...css(to), scale: 1, opacity: 1 },
      ], { duration: 360, easing: 'ease-out' })
    }
    // Coming from a stretch that is not on screen: only appear.
    else go = el.animate([{ scale: .3, opacity: 0 }, { scale: 1, opacity: 1 }], { duration: 200, easing: 'ease-out' })
    go.onfinish = () => { sliding.value = false }
  })

  return {
    ready: computed(() => minna.status === 'ready' && shown.value.length > 0),
    spots, runner, stage, stages,
    current: computed(() => spots.value.find(s => s.current)),
    /** Makes a lesson the one being learned; the learner stays on the home screen. */
    choose: (no: number) => { if (no !== vg.lessonNo.value) vg.setLesson(no) },
    /** `Bài 1–5`, or `Bài 6` for a stretch with one lesson. */
    range: computed(() => {
      const a = shown.value[0], b = shown.value.at(-1)
      return a === b ? `Bài ${a}` : `Bài ${a}–${b}`
    }),
    move: (step: number) => { picked.value = Math.min(stages.value - 1, Math.max(0, stage.value + step)) },
  }
}
