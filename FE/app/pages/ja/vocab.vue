<template>
  <main v-if="ready" class="vocab" :data-pv="ui.pane" :data-run="running || undefined" :data-focus="running || undefined">
    <PageHead to="/" :label="backLabel" :back="back"><VocabStats /></PageHead>
    <PaneTabs v-model="ui.pane" play-label="Học" board-label="Danh sách từ" />
    <section id="vplay" class="play" :class="playClass" aria-label="Học từ vựng">
      <VocabStep v-if="game.m === 'run'" :g="game" />
      <VocabEnd v-else-if="game.m === 'end'" :g="game" />
      <VocabIdle v-else />
    </section>
    <section class="box board" aria-label="Danh sách từ vựng">
      <VocabBoard />
      <div class="btns pin toquiz"><button class="btn" type="button" @click="ui.pane = 'play'">Quay lại bài</button></div>
    </section>
  </main>
  <main v-else>
    <PageHead to="/" label="Trang chủ" />
    <section class="box" aria-live="polite">
      <template v-if="failed">
        <p class="sub">Không tải được từ vựng. Kiểm tra kết nối mạng rồi thử lại.</p>
        <div class="btns"><button class="btn" @click="retry">Thử lại</button></div>
      </template>
      <p v-else class="sub">Đang tải từ vựng…</p>
    </section>
  </main>
</template>

<script setup lang="ts">
const { game, ui, ready, failed, retry, running, playClass, backLabel, back } = useVocabPage()
</script>
