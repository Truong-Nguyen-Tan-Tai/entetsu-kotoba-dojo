<script setup lang="ts">
// Reopen the section the learner used last.
const { data } = useProgress()
await navigateTo(data.sec === 'vocab' ? '/ja/vocab' : '/ja/kana', { replace: true })
</script>

<template>
  <div />
</template>
