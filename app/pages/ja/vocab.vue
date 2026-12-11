<script setup lang="ts">
definePageMeta({ section: 'vocab' })

const vg = useVocabGame()
const { game, ui } = vg
const progress = useProgress()
const timer = useQuestionTimer()

progress.data.sec = 'vocab'
watch(vg.timerSpec, spec => timer.apply(spec), { immediate: true })
onBeforeUnmount(() => {
  vg.leave()
  timer.reset()
})

/** Keyboard: 1–4 picks an option, Enter continues. */
function onKey(e: KeyboardEvent) {
  const g = game.value
  if (g.m !== 'run') return
  const st = g.steps[g.i]!
  const id = (e.target as HTMLElement | null)?.id
  if (st.t === 'choose' && st.ans === undefined && !st.to && /^[1-4]$/.test(e.key)) return vg.answer(vg.options(st)[+e.key - 1]!)
  const answered = st.t === 'intro' || ('to' in st && st.to) || ((st.t === 'choose' || st.t === 'type') && st.ans !== undefined)
  if (e.key === 'Enter' && id !== 'lgo' && id !== 'vinp' && answered) {
    e.preventDefault()
    vg.next()
  }
}
onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <main :data-pv="ui.pane">
    <PaneTabs v-model="ui.pane" play-label="Học" board-label="Danh sách từ" />
    <section id="vplay" class="box play" aria-label="Học từ vựng">
      <VocabStep v-if="game.m === 'run'" :g="game" />
      <VocabEnd v-else-if="game.m === 'end'" :g="game" />
      <VocabIdle v-else />
    </section>
    <section class="box board" aria-label="Danh sách từ vựng">
      <VocabBoard />
    </section>
  </main>
</template>
