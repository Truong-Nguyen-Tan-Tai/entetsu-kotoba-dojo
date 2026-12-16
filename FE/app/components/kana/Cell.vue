<template>
  <button
    class="cell" :class="[flags, state]"
    :tabindex="hidden ? -1 : undefined" :aria-pressed="selecting ? state === 'pick' : undefined" @click="$emit('press', k)"
  >
    <span class="k kana">{{ k }}</span><span class="r">{{ item.r }}</span><span class="h kana">{{ item.other }}</span>
    <GoalBar :count="count" />
    <span v-if="wrongs" class="wc" :title="`Sai ${wrongs} lần`">{{ wrongs > 99 ? '99+' : wrongs }}</span>
  </button>
</template>

<script setup lang="ts">
/** One chart cell: character, reading, hiragana, goal bar and wrong-answer count. */
const props = defineProps<{
  k: string
  /** Visual state: picked in selection mode, just answered, or part of the current lesson. */
  state?: string
  hidden?: boolean
  selecting?: boolean
}>()
defineEmits<{ press: [k: string] }>()
const { item, count, wrongs, flags } = useKanaCell(props)
</script>
