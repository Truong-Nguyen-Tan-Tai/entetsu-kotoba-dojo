<template>
  <div class="navw">
    <nav class="menu" aria-label="Chọn phần học">
      <NuxtLink v-for="l in links" :key="l.to" :to="l.to" class="mn" active-class="on">{{ l.label }}</NuxtLink>
    </nav>
  </div>
</template>

<script setup lang="ts">
const { links } = useAppNav()
</script>
