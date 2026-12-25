<template>
  <h2 class="h2s">Mẫu câu theo thể</h2>
  <div class="chips vfilter">
    <button
      v-for="t in tabs" :key="t.value" type="button" class="chipx sm" :class="{ on: ui.board === t.value }"
      :aria-pressed="ui.board === t.value" @click="setTab(t.value)"
    >
      <span><JpMixed :text="t.label" /></span><small>{{ t.n }}</small>
    </button>
  </div>
  <div class="vlist">
    <PatternList v-if="patterns.length" :patterns="patterns" />
    <p v-else class="sub">Chưa có mẫu câu cho thể này.</p>
  </div>
</template>

<script setup lang="ts">
const { ui, tabs, patterns, setTab } = useGrammarBoard()
</script>
