<template>
  <main :data-pv="ui.pane" :data-run="running || undefined" :data-focus="focus || undefined">
    <PageHead to="/ja/kana" :label="backLabel" :back="back"><KanaStats /></PageHead>
    <PaneTabs v-model="ui.pane" play-label="Luyện tập" board-label="Bảng chữ cái" />
    <section id="play" class="box play" :aria-label="`Luyện ${name}`">
      <KanaLearn v-if="game.m === 'learn'" :g="game" />
      <KanaFill v-else-if="game.m === 'fill'" :g="game" />
      <KanaMatch v-else-if="game.m === 'match'" :g="game" />
      <KanaTest v-else-if="game.m === 'test'" :g="game" />
      <KanaIdle v-else />
    </section>
    <section class="box board" :aria-label="`Bảng chữ ${name}`">
      <KanaBoard />
      <div class="btns pin toquiz"><button class="btn" type="button" @click="ui.pane = 'play'">Quay lại bài</button></div>
    </section>
  </main>
  <KanaDetailModal />
</template>

<script setup lang="ts">
/** The kana section (practice pane and chart) for the script its page chose. */
const { game, ui, name, running, focus, backLabel, back } = useKanaSection()
</script>
