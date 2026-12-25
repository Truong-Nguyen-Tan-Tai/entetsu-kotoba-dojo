/**
 * The stop button of a round (spec 09, R1). Once something has been answered it asks first;
 * the countdown is held while the question is open, so it does not cost the learner an answer.
 */
export function useQuizProgress(props: { started: boolean }, stop: () => void) {
  const timer = useQuestionTimer()
  const asking = ref(false)
  let opener: HTMLElement | null = null

  function close() {
    if (!asking.value) return
    asking.value = false
    timer.release()
  }
  function onStop(e: MouseEvent) {
    if (!props.started) return stop()
    opener = e.currentTarget as HTMLElement
    timer.hold()
    asking.value = true
  }
  function resume() {
    close()
    opener?.focus({ preventScroll: true })
  }
  function leave() {
    close()
    stop()
  }
  onBeforeUnmount(close)

  return { asking, onStop, resume, leave }
}
