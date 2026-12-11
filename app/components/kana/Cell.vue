<script setup lang="ts">
/** One chart cell: character, reading, hiragana, goal bar and wrong-answer count. */
const props = defineProps<{
  k: string
  /** Visual state: picked in selection mode, just answered, or part of the current lesson. */
  state?: 'pick' | 'hit' | 'lit' | ''
  hidden?: boolean
  selecting?: boolean
}>()
defineEmits<{ press: [k: string] }>()
const kana = useKana()
const progress = useProgress()
const wrongs = computed(() => progress.kanaStat(props.k).w)
</script>

<template>
  <button
    class="cell" :class="[{ full: progress.kanaCount(k) >= GOAL, weak: progress.kanaWeak(k) }, state]"
    :tabindex="hidden ? -1 : undefined" :aria-pressed="selecting ? state === 'pick' : undefined" @click="$emit('press', k)"
  >
    <span class="k kana">{{ k }}</span><span class="r">{{ kana.item(k).r }}</span><span class="h kana">{{ kana.item(k).h }}</span>
    <GoalBar :count="progress.kanaCount(k)" />
    <span v-if="wrongs" class="wc" :title="`Sai ${wrongs} lần`">{{ wrongs > 99 ? '99+' : wrongs }}</span>
  </button>
</template>
