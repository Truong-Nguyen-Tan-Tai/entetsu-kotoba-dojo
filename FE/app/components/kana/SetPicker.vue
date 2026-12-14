<template>
  <div class="sets">
    <button
      v-for="s in sets" :key="s.value" class="rw" :class="{ on: s.on }"
      :aria-pressed="s.on" @click="toggleSet(s.value)"
    >
      {{ s.label }}<small>{{ s.count }}</small>
    </button>
  </div>
</template>

<script setup lang="ts">
/** Toggles which kana sets a round or test draws from. */
const { sets, toggleSet } = useKanaSetPicker()
</script>
