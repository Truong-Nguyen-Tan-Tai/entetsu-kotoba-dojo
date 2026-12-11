<script setup lang="ts">
const LINKS = [
  { to: '/ja/kana', label: 'Luyện nhận mặt chữ' },
  { to: '/ja/vocab', label: 'Từ vựng' },
]
</script>

<template>
  <div class="navw">
    <nav class="menu" aria-label="Chọn phần học">
      <NuxtLink v-for="l in LINKS" :key="l.to" :to="l.to" class="mn" active-class="on">{{ l.label }}</NuxtLink>
    </nav>
  </div>
</template>
