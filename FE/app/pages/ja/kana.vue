<template>
  <main class="page">
    <PageHead to="/" label="Trang chủ" />
    <h1 style="margin-top:14px">Học bảng chữ cái</h1>
    <p class="sub">Chọn bảng chữ muốn luyện.</p>
    <div class="tiles two">
      <HomeTile v-for="t in tiles" :key="t.key" :tile="t" />
    </div>
  </main>
</template>

<script setup lang="ts">
const { tiles } = useKanaChooser()
</script>
