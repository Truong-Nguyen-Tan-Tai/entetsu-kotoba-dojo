<template>
  <main :data-pv="ui.pane">
    <PaneTabs v-model="ui.pane" play-label="Học" board-label="Danh sách từ" />
    <section id="vplay" class="box play" aria-label="Học từ vựng">
      <VocabStep v-if="game.m === 'run'" :g="game" />
      <VocabEnd v-else-if="game.m === 'end'" :g="game" />
      <VocabIdle v-else />
    </section>
    <section class="box board" aria-label="Danh sách từ vựng">
      <VocabBoard />
    </section>
  </main>
</template>

<script setup lang="ts">
definePageMeta({ section: 'vocab' })
const { game, ui } = useVocabPage()
</script>
