<script setup lang="ts">
/** Result header with a red ink stamp; the slot holds the title and numbers. */
const props = defineProps<{ stamp: 'ganbatte' | 'yoku' | 'goukaku' }>()
const lines = computed(() => ({ ganbatte: ['がんばって'], yoku: ['よく', 'できました'], goukaku: ['ごうかく'] })[props.stamp])
</script>

<template>
  <div class="res">
    <div class="stamp kana">
      <template v-for="(l, i) in lines" :key="i"><br v-if="i">{{ l }}</template>
    </div>
    <div><slot /></div>
  </div>
</template>
