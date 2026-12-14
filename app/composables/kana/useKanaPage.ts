/**
 * Wiring of the /ja/kana page: drives the shared timer, handles the keyboard
 * (1–4 picks an option, Enter continues, Escape closes the dialog) and resets
 * the section when the learner leaves it. Call once, from the page.
 */
export function useKanaPage() {
  const kg = useKanaGame()
  const { game, ui } = kg
  const progress = useProgress()
  const timer = useQuestionTimer()

  progress.data.sec = 'kana'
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
