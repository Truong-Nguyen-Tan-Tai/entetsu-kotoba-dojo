<template>
  <span class="spill">Đã thuộc <b>{{ done }}/{{ total }}</b> từ</span>
  <span class="spill">Hay sai <b class="c-bad">{{ weak }}</b> từ</span>
</template>

<script setup lang="ts">
const { total, done, weak } = useVocabStats()
</script>
