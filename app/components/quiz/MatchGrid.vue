<script setup lang="ts" generic="T extends string | number">
/**
 * Two columns to pair up. Both columns hold the same items in different orders;
 * the slots render the left label (the prompt) and the right label (the answer).
 */
defineProps<{
  left: T[]
  right: T[]
  got: T[]
  selLeft: T | null
  selRight: T | null
  /** The wrong pair just tried, shown shaking. */
  wrong: [T, T] | null
  leftClass?: string
  rightClass?: string
}>()
defineEmits<{ pick: [side: 'l' | 'r', value: T] }>()
defineSlots<{
  left(props: { value: T }): unknown
  right(props: { value: T }): unknown
}>()
</script>

<template>
  <div class="mgrid">
    <div class="mcol">
      <button
        v-for="k in left" :key="k" class="mb" :class="[leftClass, got.includes(k) ? 'got' : wrong?.[0] === k ? 'bad' : selLeft === k ? 'sel' : '']"
        :disabled="got.includes(k)" @click="$emit('pick', 'l', k)"
      >
        <slot name="left" :value="k" />
      </button>
    </div>
    <div class="mcol">
      <button
        v-for="k in right" :key="k" class="mb" :class="[rightClass, got.includes(k) ? 'got' : wrong?.[1] === k ? 'bad' : selRight === k ? 'sel' : '']"
        :disabled="got.includes(k)" @click="$emit('pick', 'r', k)"
      >
        <slot name="right" :value="k" />
      </button>
    </div>
  </div>
</template>
