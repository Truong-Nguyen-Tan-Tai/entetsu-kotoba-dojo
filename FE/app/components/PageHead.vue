<template>
  <div class="phead">
    <NuxtLink :to="to" class="back"><AppIcon name="back" />{{ label }}</NuxtLink>
    <div class="stats"><slot /></div>
  </div>
</template>

<script setup lang="ts">
/** Top of a sub-screen: a back link, and the section's stats on the right. */
defineProps<{ to: string, label: string }>()
</script>
