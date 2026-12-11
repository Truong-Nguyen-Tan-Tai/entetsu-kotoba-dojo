<script setup lang="ts" generic="T extends string | number">
/**
 * Four numbered answer buttons. Once answered, the right one turns green, the
 * picked wrong one red, and the rest fade. The default slot renders a label.
 */
defineProps<{
  options: T[]
  correct: T
  /** The picked answer; undefined or null while unanswered. */
  picked?: T | string | null
  answered: boolean
  /** Extra classes on each button, such as 'kana' or 'lat'. */
  itemClass?: string
}>()
defineEmits<{ pick: [value: T] }>()
defineSlots<{ default(props: { value: T }): unknown }>()
</script>

<template>
  <div class="opts">
    <button
      v-for="(v, j) in options" :key="v"
      class="opt" :class="[itemClass, answered ? (v === correct ? 'ok' : v === picked ? 'bad' : 'dim') : '']"
      :disabled="answered" @click="$emit('pick', v)"
    >
      <span class="n">{{ j + 1 }}</span><slot :value="v" />
    </button>
  </div>
</template>
