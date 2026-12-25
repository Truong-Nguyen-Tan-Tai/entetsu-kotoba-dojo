<template>
  <main v-if="ready && !empty" class="grammar" :data-pv="ui.pane" :data-run="running || undefined" :data-focus="running || undefined">
    <PageHead to="/" :label="backLabel" :back="back" />
    <PaneTabs v-model="ui.pane" play-label="Luyện" board-label="Mẫu câu" />
    <section class="play" :class="playClass" aria-label="Luyện ngữ pháp">
      <GrammarConj v-if="game.m === 'run'" :g="game" />
      <GrammarEnd v-else-if="game.m === 'end'" :g="game" />
      <GrammarIdle v-else />
    </section>
    <section class="box board" aria-label="Mẫu câu theo thể">
      <GrammarBoard />
      <div class="btns pin toquiz"><button class="btn" type="button" @click="ui.pane = 'play'">Quay lại bài</button></div>
    </section>
  </main>
  <main v-else>
    <PageHead to="/" label="Trang chủ" />
    <section class="box" aria-live="polite">
      <template v-if="failed">
        <p class="sub">Không tải được bài luyện. Kiểm tra kết nối mạng rồi thử lại.</p>
        <div class="btns"><button class="btn" @click="retry">Thử lại</button></div>
      </template>
      <p v-else-if="ready" class="sub">Chưa có bài luyện.</p>
      <p v-else class="sub">Đang tải bài luyện…</p>
    </section>
  </main>
</template>

<script setup lang="ts">
/** "Ngữ pháp": the "Chia động từ" drill and the sentence patterns by form (docs/spec/07-content-editor.md, "7c-2, 7c-3"). */
const { game, ui, ready, failed, empty, retry, running, playClass, backLabel, back } = useGrammarPage()
</script>
