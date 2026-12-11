<script setup lang="ts">
const { game } = useKanaGame()
const kana = useKana()
const progress = useProgress()
const score = computed(() => {
  const g = game.value
  if ((g.m === 'fill' || g.m === 'match' || g.m === 'test') && g.done) return g.score
  return g.m === 'match' ? Math.round(g.score) : 0
})
const weakCount = computed(() => kana.all.filter(progress.kanaWeak).length)
</script>

<template>
  <span class="chip c-pri">Điểm lượt <b>{{ score }}</b></span>
  <span class="chip">Kỷ lục <b>{{ progress.data.best }}</b></span>
  <span class="chip c-bad">Chữ hay sai <b>{{ weakCount }}</b></span>
</template>
