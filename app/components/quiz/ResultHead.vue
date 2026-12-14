<template>
  <div class="res">
    <div class="stamp kana">
      <template v-for="(l, i) in lines" :key="i"><br v-if="i">{{ l }}</template>
    </div>
    <div><slot /></div>
  </div>
</template>

<script setup lang="ts">
import type { Stamp } from '~/composables/quiz/useQuizViews'

/** Result header with a red ink stamp; the slot holds the title and numbers. */
const props = defineProps<{ stamp: Stamp }>()
const { lines } = useResultStamp(props)
</script>
