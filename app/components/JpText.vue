<script setup lang="ts">
/** Renders furigana markup such as {私|わたし}たち as ruby text. */
const props = defineProps<{ markup: string }>()
const parts = computed(() => parseFurigana(props.markup))
</script>

<template>
  <template v-for="(p, i) in parts" :key="i">
    <ruby v-if="p.ruby">{{ p.text }}<rt>{{ p.ruby }}</rt></ruby>
    <template v-else>{{ p.text }}</template>
  </template>
</template>
