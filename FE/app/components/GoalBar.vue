<template>
  <span class="pb" :class="[tier, { big }]" :title="title"><i :style="{ width }" /></span>
</template>

<script setup lang="ts">
/** Progress toward GOAL right answers, coloured by tier. */
const props = defineProps<{ count: number, big?: boolean }>()
const { width, tier, title } = useGoalBar(props)
</script>
