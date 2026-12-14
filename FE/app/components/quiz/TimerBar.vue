<template>
  <template v-if="view">
    <div class="trow">
      <div class="tbar"><i :class="tone" :style="{ width }" /></div>
      <span>{{ text }}</span>
    </div>
    <p v-if="label" class="sub" style="margin:-6px 0 10px">{{ label }}</p>
  </template>
</template>

<script setup lang="ts">
/** Countdown bar for the question identified by `tkey`; hidden when there is no time limit. */
const props = defineProps<{ tkey: string, ms: number, label?: string }>()
const { view, tone, width, text } = useTimerBar(props)
</script>
