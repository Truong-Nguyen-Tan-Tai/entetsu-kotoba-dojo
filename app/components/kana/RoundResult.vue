<template>
  <QuizResultHead :stamp="bad ? 'ganbatte' : 'yoku'">
    <h3>{{ title }}</h3>
    <div class="nums">
      <span class="c-pri"><b>{{ g.score }}</b> điểm</span>
      <span class="c-ok"><b>{{ total - bad }}</b> đúng</span>
      <span class="c-bad"><b>{{ bad }}</b> sai</span>
    </div>
    <p v-if="g.peek" class="sub">Bạn đã tra bảng trong lượt này nên điểm chỉ còn một nửa.</p>
    <p v-if="autoGraded" class="sub">Hết giờ nên bài được chấm tự động.</p>
    <p v-if="timedOutPairs" class="sub">{{ timedOutPairs }} cặp bị tính sai do hết giờ.</p>
  </QuizResultHead>
</template>

<script setup lang="ts">
import type { FillGame, MatchGame } from '~/composables/kana/useKanaGame'

/** Score header after a fill or match round. */
const props = defineProps<{ g: FillGame | MatchGame }>()
const { total, bad, title, autoGraded, timedOutPairs } = useKanaRoundResult(props)
</script>
