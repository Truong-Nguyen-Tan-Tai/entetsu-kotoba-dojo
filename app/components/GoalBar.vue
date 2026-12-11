<script setup lang="ts">
/** Progress toward GOAL right answers, coloured by tier. */
const props = defineProps<{ count: number, big?: boolean }>()
const width = computed(() => Math.min(100, props.count / GOAL * 100))
</script>

<template>
  <span class="pb" :class="[`t-${goalTier(count)}`, { big }]" :title="`${Math.min(count, GOAL)}/${GOAL} lần đúng`">
    <i :style="{ width: width + '%' }" />
  </span>
</template>
