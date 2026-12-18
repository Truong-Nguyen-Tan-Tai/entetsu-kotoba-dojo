<template>
  <main class="page">
    <h1>Hôm nay học gì?</h1>
    <p class="sub">Chọn một việc để bắt đầu.</p>
    <div class="tiles">
      <HomeTile v-for="t in tiles" :key="t.key" :tile="t" />
    </div>
  </main>
</template>

<script setup lang="ts">
const { tiles } = useHome()
</script>
