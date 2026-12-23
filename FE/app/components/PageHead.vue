<template>
  <div class="phead">
    <button v-if="back" class="back" type="button" @click="back"><AppIcon name="back" />{{ label }}</button>
    <NuxtLink v-else :to="to" class="back"><AppIcon name="back" />{{ label }}</NuxtLink>
    <div class="stats"><slot /></div>
  </div>
</template>

<script setup lang="ts">
/**
 * Top of a sub-screen: a back link, and the section's stats on the right. With `back`, the
 * button goes back one step inside the screen (a round in progress → its menu) instead of `to`.
 */
defineProps<{ to: string, label: string, back?: () => void }>()
</script>
