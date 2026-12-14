<template>
  <span class="chip c-ok">Đạt 50 lần <b>{{ done }}/{{ total }}</b></span>
  <span class="chip c-bad">Từ hay sai <b>{{ weak }}</b></span>
</template>

<script setup lang="ts">
const { total, done, weak } = useVocabStats()
</script>
