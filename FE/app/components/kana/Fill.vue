<template>
  <KanaRoundResult v-if="g.done" :g="g" />
  <template v-else>
    <div class="top">
      <span class="t">Điền cách đọc dưới mỗi chữ · {{ filled }}/{{ g.items.length }}</span>
      <button class="btn ghost sm" @click="toMenu">Dừng</button>
    </div>
    <QuizTimerBar :tkey="`f${g.uid}`" :ms="limitMs() * g.items.length" :label="timerLabel" />
  </template>

  <div class="fgrid">
    <div v-for="(it, i) in g.items" :key="it.k" class="fc" :class="cellState(it.good)">
      <span class="k kana">{{ it.k }}</span>
      <span class="hn"><JpMixed v-if="it.hint && !g.done" :text="'gợi ý: ' + kana.item(it.k).other" /></span>
      <input
        v-model="it.v" v-autofocus="i === 0" class="fi" :data-i="i" :disabled="g.done"
        autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"
        :aria-label="`Cách đọc của ${it.k}`" @keydown.enter.prevent="onEnter(i)"
      >
      <span v-if="g.done && !it.good" class="ans">{{ kana.item(it.k).r }}</span>
    </div>
  </div>

  <KanaRoundEnd v-if="g.done" :g="g" />
  <template v-else>
    <div class="btns">
      <button class="btn" @click="grade">Chấm điểm</button>
      <button class="btn ghost sm" @click="reveal">Tra bảng chữ</button>
    </div>
    <p class="sub" style="margin-top:10px">Nhấn Enter để sang ô tiếp theo. Gõ kiểu khác cũng được: si, ti, tu, hu, sya, zya…</p>
  </template>
</template>

<script setup lang="ts">
import type { FillGame } from '~/composables/kana/useKanaGame'

const props = defineProps<{ g: FillGame }>()
const { kana, filled, timerLabel, cellState, onEnter, limitMs, grade, reveal, toMenu } = useKanaFillView(props)
</script>
