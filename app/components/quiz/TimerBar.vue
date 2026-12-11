<script setup lang="ts">
/** Countdown bar for the question identified by `tkey`; hidden when there is no time limit. */
const props = defineProps<{ tkey: string, ms: number, label?: string }>()
const timer = useQuestionTimer()
const v = computed(() => timer.view(props.tkey, props.ms))
const tone = computed(() => (!v.value ? '' : v.value.fraction < 0.25 ? 'lo' : v.value.fraction < 0.5 ? 'mid' : ''))
</script>

<template>
  <template v-if="v">
    <div class="trow">
      <div class="tbar"><i :class="tone" :style="{ width: v.fraction * 100 + '%' }" /></div>
      <span>{{ v.expired ? 'Hết giờ' : Math.ceil(v.left / 1000) + ' giây' }}</span>
    </div>
    <p v-if="label" class="sub" style="margin:-6px 0 10px">{{ label }}</p>
  </template>
</template>
