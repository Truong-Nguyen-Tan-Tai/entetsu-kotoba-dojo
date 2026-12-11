<script setup lang="ts">
/** Progress line at the top of a lesson or test, with a stop button. */
defineProps<{ label: string, fraction: number }>()
defineEmits<{ stop: [] }>()
</script>

<template>
  <div class="prog">
    <span>{{ label }}</span>
    <div class="track"><i :style="{ width: fraction * 100 + '%' }" /></div>
    <button class="btn ghost sm" @click="$emit('stop')">Dừng</button>
  </div>
</template>
