<template>
  <main class="page">
    <h1>Hôm nay học gì?</h1>
    <p class="sub">Chọn một việc để bắt đầu.</p>
    <div class="tiles">
      <HomeTile v-for="t in tiles" :key="t.key" :tile="t" />
    </div>
    <template v-if="editTiles.length">
      <h2 class="hsec">Soạn bài <small>Chỉ quản trị viên thấy</small></h2>
      <div class="tiles three">
        <HomeTile v-for="t in editTiles" :key="t.key" :tile="t" />
      </div>
    </template>
  </main>
</template>

<script setup lang="ts">
const { tiles, editTiles } = useHome()
</script>
