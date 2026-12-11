<script setup lang="ts">
/** On narrow screens, switches between the practice pane and the reference pane. */
defineProps<{ playLabel: string, boardLabel: string }>()
const pane = defineModel<'play' | 'board'>({ required: true })
function pick(v: 'play' | 'board') {
  pane.value = v
  window.scrollTo(0, 0)
}
</script>

<template>
  <div class="ptabs" role="tablist">
    <button
      v-for="[k, l] in ([['play', playLabel], ['board', boardLabel]] as const)" :key="k"
      class="pt" :class="{ on: pane === k }" role="tab" :aria-selected="pane === k" @click="pick(k)"
    >
      {{ l }}
    </button>
  </div>
</template>
