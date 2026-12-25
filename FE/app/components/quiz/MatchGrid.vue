<template>
  <div class="mgrid">
    <div class="mcol">
      <button
        v-for="k in left" :key="k" class="mb" :class="[leftClass, stateOf('l', k)]"
        :disabled="got.includes(k)" @click="$emit('pick', 'l', k)"
      >
        <slot name="left" :value="k" />
      </button>
    </div>
    <div class="mcol">
      <button
        v-for="k in right" :key="k" class="mb" :class="[rightClass, stateOf('r', k)]"
        :disabled="got.includes(k)" @click="$emit('pick', 'r', k)"
      >
        <slot name="right" :value="k" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts" generic="T extends string | number">
/**
 * Two columns to pair up. Both columns hold the same items in different orders;
 * the slots render the left label (the prompt) and the right label (the answer).
 */
const props = defineProps<{
  left: T[]
  right: T[]
  got: T[]
  selLeft: T | null
  selRight: T | null
  /** The wrong pair just tried, shown shaking. */
  wrong: [T, T] | null
  /** Pairs left when the time ran out: shown faded, not green. */
  missed?: T[]
  leftClass?: string
  rightClass?: string
}>()
defineEmits<{ pick: [side: 'l' | 'r', value: T] }>()
defineSlots<{
  left(props: { value: T }): unknown
  right(props: { value: T }): unknown
}>()
const { stateOf } = useMatchGrid<T>(props)
</script>
