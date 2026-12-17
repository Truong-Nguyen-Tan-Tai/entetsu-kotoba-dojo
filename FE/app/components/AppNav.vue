<template>
  <nav class="menu" aria-label="Menu chính">
    <NuxtLink
      v-for="l in links" :key="l.to" :to="l.to" class="mn" :class="{ on: isOn(l) }"
      :aria-current="isOn(l) ? 'page' : undefined"
    >
      <AppIcon :name="l.icon" />{{ l.label }}
    </NuxtLink>
  </nav>
</template>

<script setup lang="ts">
const { links, isOn } = useAppNav()
</script>
