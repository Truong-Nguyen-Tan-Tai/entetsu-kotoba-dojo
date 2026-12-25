<template>
  <main class="page home">
    <section class="hero" aria-labelledby="hero-title">
      <div class="heroc">
        <template v-if="ready">
          <p class="hgreet">{{ greeting }}</p>
          <Transition name="hslide" mode="out-in">
            <div :key="lesson.no" class="hinfo">
              <h1 id="hero-title">{{ lesson.title }}</h1>
              <p>{{ lesson.line }}</p>
              <div class="segs" aria-hidden="true"><i v-for="n in lesson.total" :key="n" :class="{ on: n <= lesson.done }" /></div>
            </div>
          </Transition>
          <button type="button" class="btn bstack" @click="resume">{{ lesson.action }}<small>{{ lesson.next }}</small></button>
        </template>
        <template v-else>
          <h1 id="hero-title">{{ greeting }}</h1>
          <p>Hôm nay học gì? Chọn một việc để bắt đầu.</p>
        </template>
      </div>
      <HomeTrail />
    </section>
    <nav class="choices" aria-label="Chọn việc để học">
      <HomeChoice v-for="c in choices" :key="c.icon" :choice="c" />
    </nav>
    <section v-if="ready && wordOfDay" class="card hday" aria-labelledby="hday-title">
      <h2 id="hday-title">Từ của ngày</h2>
      <p class="hword kana"><JpText :markup="wordOfDay.markup" /></p>
      <p><b>{{ wordOfDay.meaning }}</b> <span class="muted">{{ wordOfDay.romaji }}</span></p>
      <NuxtLink :to="wordOfDay.to">Xem trong {{ wordOfDay.lesson }}</NuxtLink>
    </section>
  </main>
</template>

<script setup lang="ts">
const { choices, greeting, ready, lesson, resume, wordOfDay } = useHomePage()
</script>
