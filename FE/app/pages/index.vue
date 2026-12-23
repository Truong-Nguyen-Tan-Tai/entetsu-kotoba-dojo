<template>
  <main class="page">
    <h1>{{ greeting }}</h1>
    <p class="sub">Hôm nay học gì? Chọn một việc để bắt đầu.</p>
    <div class="tiles">
      <HomeTile v-for="t in tiles" :key="t.key" :tile="t" />
    </div>
    <div v-if="ready" class="hrow">
      <section class="card hcont" aria-labelledby="hcont-title">
        <p class="eyebrow acc">Tiếp tục bài đang học</p>
        <h2 id="hcont-title" class="h2c">{{ lesson.title }}</h2>
        <p class="sub">{{ lesson.line }}</p>
        <span class="ptrack"><i :style="{ width: lesson.width }" /></span>
        <NuxtLink :to="lesson.to" class="btn vgo">{{ lesson.action }}</NuxtLink>
      </section>
      <section v-if="wordOfDay" class="card hday" aria-labelledby="hday-title">
        <p id="hday-title" class="eyebrow acc">Từ của ngày</p>
        <p class="hword kana"><JpText :markup="wordOfDay.markup" /></p>
        <p class="hmean">{{ wordOfDay.meaning }}<span v-if="wordOfDay.romaji"> · {{ wordOfDay.romaji }}</span></p>
        <p class="sub">{{ wordOfDay.lesson }}</p>
      </section>
    </div>
  </main>
</template>

<script setup lang="ts">
const { tiles, greeting, ready, lesson, wordOfDay } = useHomePage()
</script>
