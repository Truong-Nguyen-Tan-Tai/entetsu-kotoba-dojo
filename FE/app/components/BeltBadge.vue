<template>
  <span class="belt" :class="[kind, size]" :role="text ? undefined : 'img'" :aria-label="text ? undefined : label" :title="label">
    <svg viewBox="0 0 64 40" aria-hidden="true">
      <!-- A tied belt: the band round the waist, two tails, the knot on top. -->
      <rect class="bf" x="3" y="11" width="58" height="9" rx="2" />
      <path class="bf" d="M28 19 17 35l7 3 10-17z" />
      <path class="bf" d="M36 19l11 16-7 3-10-17z" />
      <g v-if="master">
        <path class="br" d="M3 15.5h58" />
        <path class="btip" d="M17 35l7 3 2.4-4-7-3z" />
        <path class="btip" d="M47 35l-7 3-2.4-4 7-3z" />
      </g>
      <rect class="bf" x="25" y="7" width="14" height="17" rx="3" />
    </svg>
    <span v-if="text" class="bt">{{ label }}<small>{{ belt.jp }} · {{ belt.title }}</small></span>
  </span>
</template>

<script setup lang="ts">
/** The learner's belt (docs/spec/05-ui.md, "Đai theo trình độ"). `text` adds its name beside it. */
const props = defineProps<{ level: string, role?: string, size?: 'sm' | 'lg', text?: boolean }>()
const { belt, kind, master, label } = useBeltBadge(props)
</script>
