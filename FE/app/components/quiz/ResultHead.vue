<template>
  <div class="res" :class="tone">
    <div class="stamp kana">
      <template v-for="(l, i) in lines" :key="i"><br v-if="i">{{ l }}</template>
    </div>
    <div><slot /></div>
    <div class="cheer">
      <img class="sam" :src="mascot" alt="" width="96" height="96">
      <span>{{ cheerText }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * Result header: the stamp, the title and numbers (slot) and a samurai cheering the learner on.
 * All take the result's colour: green with no mistakes, yellow with some, red when all are wrong.
 */
const props = defineProps<{ wrong: number, total: number, stamp?: 'goukaku' }>()
const { lines, tone, cheerText, mascot } = useResultStamp(props)
</script>
