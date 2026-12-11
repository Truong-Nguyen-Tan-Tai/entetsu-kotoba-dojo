<script setup lang="ts">
definePageMeta({ section: 'kana' })

const kg = useKanaGame()
const { game, ui } = kg
const progress = useProgress()
const timer = useQuestionTimer()

progress.data.sec = 'kana'
watch(kg.timerSpec, spec => timer.apply(spec), { immediate: true })
onBeforeUnmount(() => {
  kg.leave()
  timer.reset()
})

/** Keyboard: 1–4 picks an option, Enter continues, Escape closes the detail dialog. */
function onKey(e: KeyboardEvent) {
  if (ui.detail) {
    if (e.key === 'Escape') ui.detail = null
    return
  }
  const target = e.target as HTMLElement | null
  const g = game.value
  const digit = /^[1-4]$/.test(e.key) ? +e.key - 1 : -1
  if (g.m === 'test' && !g.done) {
    const st = g.steps[g.i]!
    if (st.t === 'choose' && st.ans === undefined && digit >= 0) return kg.testAnswer(kg.testOptions(st)[digit]!)
    const answered = st.t === 'match' ? !!st.timeout : st.ans !== undefined || !!st.timeout
    if (e.key === 'Enter' && answered && target?.id !== 'lgo') {
      e.preventDefault()
      kg.testNext()
    }
    return
  }
  if (g.m === 'learn') {
    if (g.ph === 'quiz' && !g.pick && digit >= 0) return kg.learnPick(kg.learnOptions(g, g.q[g.qi]!)[digit]!)
    if (e.key === 'Enter' && target?.id !== 'lgo' && (g.ph === 'intro' || (g.ph === 'quiz' && g.pick))) {
      e.preventDefault()
      kg.learnNext()
    }
  }
}
onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <main :data-pv="ui.pane">
    <PaneTabs v-model="ui.pane" play-label="Luyện tập" board-label="Bảng chữ cái" />
    <section id="play" class="box play" aria-label="Luyện nhận mặt chữ">
      <KanaLearn v-if="game.m === 'learn'" :g="game" />
      <KanaFill v-else-if="game.m === 'fill'" :g="game" />
      <KanaMatch v-else-if="game.m === 'match'" :g="game" />
      <KanaTest v-else-if="game.m === 'test'" :g="game" />
      <KanaIdle v-else />
    </section>
    <section class="box board" aria-label="Bảng chữ Katakana">
      <KanaBoard />
    </section>
  </main>
  <KanaDetailModal />
</template>
