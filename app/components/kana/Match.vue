<script setup lang="ts">
import type { MatchGame } from '~/composables/useKanaGame'

defineProps<{ g: MatchGame }>()
const { matchClick, reveal, toMenu } = useKanaGame()
const kana = useKana()
const progress = useProgress()
</script>

<template>
  <template v-if="g.done">
    <KanaRoundResult :g="g" />
    <KanaRoundEnd :g="g" />
  </template>
  <template v-else>
    <div class="top">
      <span class="t">Ghép chữ với cách đọc</span>
      <div class="dots"><i v-for="(_, i) in g.bs" :key="i" :class="i < g.b ? 'on' : i === g.b ? 'cur' : ''" /></div>
      <button class="btn ghost sm" @click="toMenu">Dừng</button>
    </div>
    <QuizTimerBar :tkey="`m${g.uid}_${g.b}`" :ms="progress.limitMs() * 3" />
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
    <div class="btns"><button class="btn ghost sm" @click="reveal">Tra bảng chữ</button></div>
  </template>
</template>
