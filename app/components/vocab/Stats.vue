<script setup lang="ts">
const { ids } = useVocabGame()
const progress = useProgress()
const done = computed(() => ids.value.filter(i => progress.vocabCount(i) >= GOAL).length)
const weak = computed(() => ids.value.filter(progress.vocabWeak).length)
</script>

<template>
  <span class="chip c-ok">Đạt 50 lần <b>{{ done }}/{{ ids.length }}</b></span>
  <span class="chip c-bad">Từ hay sai <b>{{ weak }}</b></span>
</template>
