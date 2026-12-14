<template>
  <main :data-pv="ui.pane">
    <PaneTabs v-model="ui.pane" play-label="Luyện tập" board-label="Bảng chữ cái" />
    <section id="play" class="box play" aria-label="Luyện nhận mặt chữ">
      <KanaLearn v-if="game.m === 'learn'" :g="game" />
      <KanaFill v-else-if="game.m === 'fill'" :g="game" />
      <KanaMatch v-else-if="game.m === 'match'" :g="game" />
      <KanaTest v-else-if="game.m === 'test'" :g="game" />
      <KanaIdle v-else />
    </section>
    <section class="box board" aria-label="Bảng chữ Katakana">
      <KanaBoard />
    </section>
  </main>
  <KanaDetailModal />
</template>

<script setup lang="ts">
definePageMeta({ section: 'kana' })
const { game, ui } = useKanaPage()
</script>
