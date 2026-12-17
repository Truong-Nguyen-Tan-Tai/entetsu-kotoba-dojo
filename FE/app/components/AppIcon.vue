<template>
  <svg class="ico" viewBox="0 0 24 24" aria-hidden="true">
    <path v-for="d in paths" :key="d" :d="d" />
  </svg>
</template>

<script setup lang="ts">
import type { IconName } from '~/composables/layout/useAppIcon'

const props = defineProps<{ name: IconName }>()
const { paths } = useAppIcon(props)
</script>
