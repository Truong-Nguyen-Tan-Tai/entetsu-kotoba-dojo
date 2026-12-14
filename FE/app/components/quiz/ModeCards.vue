<template>
  <div class="seg" :class="cols">
    <button v-for="m in modes" :key="m.value" class="sg" :class="{ on: mode === m.value }" @click="mode = m.value">
      {{ m.title }}<small>{{ m.desc }}</small>
    </button>
  </div>
</template>

<script setup lang="ts" generic="T extends string">
/** Large toggle cards to choose a study mode. */
defineProps<{ modes: { value: T, title: string, desc: string }[], cols: 'three' | 'four' }>()
const mode = defineModel<T>({ required: true })
</script>
