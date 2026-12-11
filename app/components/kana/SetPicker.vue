<script setup lang="ts">
import type { KanaSet } from '~/data/types'

/** Toggles which kana sets a round or test draws from. */
const { ui } = useKanaGame()
const { setInfo } = useKana()
const toggle = (s: KanaSet) => (ui.sets.has(s) ? ui.sets.delete(s) : ui.sets.add(s))
</script>

<template>
  <div class="sets">
    <button
      v-for="(info, s) in setInfo" :key="s" class="rw" :class="{ on: ui.sets.has(s) }"
      :aria-pressed="ui.sets.has(s)" @click="toggle(s)"
    >
      {{ info[0] }}<small>{{ info[1] }}</small>
    </button>
  </div>
</template>
