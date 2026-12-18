<template>
  <main class="page">
    <PageHead to="/" label="Trang học" />
    <h1 style="margin-top:14px">Soạn bài</h1>
    <p class="sub">Nhập nội dung cho phần học. Bài mới ở dạng nháp cho tới khi bạn bấm Xuất bản.</p>
    <div class="tiles three">
      <HomeTile v-for="t in tiles" :key="t.key" :tile="t" />
    </div>
  </main>
</template>

<script setup lang="ts">
const { tiles } = useAdminHome()
</script>
