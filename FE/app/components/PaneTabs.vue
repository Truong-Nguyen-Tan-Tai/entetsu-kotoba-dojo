<template>
  <div class="ptabs" role="tablist">
    <button
      v-for="t in tabs" :key="t.value" class="pt" :class="{ on: pane === t.value }" role="tab"
      :aria-selected="pane === t.value" @click="pick(t.value)"
    >
      {{ t.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
import type { Pane } from '~/composables/layout/usePaneTabs'

/** On narrow screens, switches between the practice pane and the reference pane. */
const props = defineProps<{ playLabel: string, boardLabel: string }>()
const pane = defineModel<Pane>({ required: true })
const { tabs, pick } = usePaneTabs(pane, props)
</script>
