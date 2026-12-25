<template>
  <template v-if="g.done">
    <KanaRoundResult :g="g" />
    <KanaRoundEnd :g="g" />
  </template>
  <template v-else>
    <QuizProgress :label="`Lượt ${count}`" :fraction="g.b / g.bs.length" :count="count" :started="started" @stop="toMenu" />
    <p class="ask">Ghép chữ với cách đọc</p>
    <QuizTimerBar :tkey="`m${g.uid}_${g.b}`" :ms="limitMs() * 3" />
    <div v-if="g.toMsg" class="fb" style="margin:0 0 12px">
      <strong>Hết giờ ở lượt trước</strong>
      <p>Các cặp tính là sai: <span class="kana" style="font-weight:700">{{ g.toMsg }}</span></p>
    </div>
    <QuizMatchGrid
      :left="g.L" :right="g.R" :got="g.got" :sel-left="g.sl" :sel-right="g.sr" :wrong="g.wr"
      left-class="kana" right-class="lat" @pick="matchClick"
    >
      <template #left="{ value }">{{ value }}</template>
      <template #right="{ value }">{{ kana.item(value).r }}</template>
    </QuizMatchGrid>
    <div class="btns pin"><button class="btn ghost" @click="reveal">Tra bảng chữ (trừ nửa điểm)</button></div>
  </template>
</template>

<script setup lang="ts">
import type { MatchGame } from '~/composables/kana/useKanaGame'

const props = defineProps<{ g: MatchGame }>()
const { kana, count, started, limitMs, matchClick, reveal, toMenu } = useKanaMatchView(props)
</script>
