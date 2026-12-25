import type { KanaScript } from '~/data/types'

/**
 * Wiring of a kana page (/ja/hiragana, /ja/katakana): chooses the script, drives the shared timer, handles the keyboard
 * (1–4 picks an option, Enter continues, Escape closes the dialog) and resets
 * the section when the learner leaves it. Call once, from the page.
 */
export function useKanaPage(script: KanaScript) {
  const kg = useKanaGame()
  const { game, ui } = kg
  const progress = useProgress()
  const timer = useQuestionTimer()

  kg.setScript(script)
  progress.data.sec = script === 'hira' ? 'hira' : 'kana'
  watch(kg.timerSpec, spec => timer.apply(spec), { immediate: true })

  function onKey(e: KeyboardEvent) {
    if (ui.detail) {
      if (e.key === 'Escape') ui.detail = null
      return
    }
    const onContinueButton = (e.target as HTMLElement | null)?.id === 'lgo'
    const g = game.value
    const digit = /^[1-4]$/.test(e.key) ? +e.key - 1 : -1
    if (g.m === 'test' && !g.done) {
      const st = g.steps[g.i]!
      if (st.t === 'choose' && st.ans === undefined && digit >= 0) return kg.testAnswer(kg.testOptions(st)[digit]!)
      const answered = st.t === 'match' ? !!st.timeout : st.ans !== undefined || !!st.timeout
      if (e.key === 'Enter' && answered && !onContinueButton) {
        e.preventDefault()
        kg.testNext()
      }
      return
    }
    if (g.m === 'learn') {
      if (g.ph === 'quiz' && !g.pick && digit >= 0) return kg.learnPick(kg.learnOptions(g, g.q[g.qi]!)[digit]!)
      if (e.key === 'Enter' && !onContinueButton && (g.ph === 'intro' || (g.ph === 'quiz' && g.pick))) {
        e.preventDefault()
        kg.learnNext()
      }
    }
  }

  onMounted(() => document.addEventListener('keydown', onKey))
  onBeforeUnmount(() => {
    document.removeEventListener('keydown', onKey)
    kg.leave()
    timer.reset()
  })

  return { game, ui }
}

/** What the kana section renders: the game, view flags and the script's name. */
export function useKanaSection() {
  const { game, ui, inRound, toMenu } = useKanaGame()
  const kana = useKana()
  return {
    game,
    ui,
    name: computed(() => kana.name),
    /** A round is in progress: the practice pane gets the wider column (main[data-run] in main.css). */
    running: computed(() => game.value.m !== 'idle'),
    /** Working on a round, not on its result: the focus layout (main[data-focus] in main.css). */
    focus: computed(() => inRound.value || (game.value.m === 'learn' && game.value.ph === 'intro')),
    /**
     * The back button: during a round (or on its result) it returns to the menu of lessons and
     * modes; only from that menu does it leave for the alphabet picker (/ja/kana).
     */
    backLabel: computed(() => (game.value.m === 'idle' ? 'Chữ cái' : 'Chọn bài')),
    back: computed(() => (game.value.m === 'idle' ? undefined : toMenu)),
  }
}
