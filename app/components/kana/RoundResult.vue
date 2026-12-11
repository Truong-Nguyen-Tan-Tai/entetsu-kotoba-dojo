<script setup lang="ts">
import type { FillGame, MatchGame } from '~/composables/useKanaGame'

/** Score header after a fill or match round. */
const props = defineProps<{ g: FillGame | MatchGame }>()
const total = computed(() => (props.g.m === 'fill' ? props.g.items.length : props.g.bs.flat().length))
const bad = computed(() => props.g.wrong.length)
</script>

<template>
  <QuizResultHead :stamp="bad ? 'ganbatte' : 'yoku'">
    <h3>{{ g.rec ? 'Kỷ lục mới!' : bad ? 'Xong lượt này' : 'Hoàn hảo!' }}</h3>
    <div class="nums">
      <span class="c-pri"><b>{{ g.score }}</b> điểm</span>
      <span class="c-ok"><b>{{ total - bad }}</b> đúng</span>
      <span class="c-bad"><b>{{ bad }}</b> sai</span>
    </div>
    <p v-if="g.peek" class="sub">Bạn đã tra bảng trong lượt này nên điểm chỉ còn một nửa.</p>
    <p v-if="g.m === 'fill' && g.to" class="sub">Hết giờ nên bài được chấm tự động.</p>
    <p v-if="g.m === 'match' && g.toN" class="sub">{{ g.toN }} cặp bị tính sai do hết giờ.</p>
  </QuizResultHead>
</template>
