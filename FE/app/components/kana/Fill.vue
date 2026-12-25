<template>
  <KanaRoundResult v-if="g.done" :g="g" />
  <template v-else>
    <QuizProgress
      :label="`Đã điền ${filled}/${g.items.length}`" :fraction="filled / g.items.length"
      :count="`${filled}/${g.items.length}`" :started="filled > 0" @stop="toMenu"
    />
    <p class="ask">Điền cách đọc dưới mỗi chữ</p>
    <QuizTimerBar :tkey="`f${g.uid}`" :ms="limitMs() * g.items.length" :label="timerLabel" />
  </template>

  <div class="fgrid">
    <div v-for="(it, i) in g.items" :key="it.k" class="fc" :class="cellState(it.good)">
      <span class="k kana">{{ it.k }}</span>
      <span class="hn"><JpMixed v-if="it.hint && !g.done" :text="'gợi ý: ' + kana.item(it.k).other" /></span>
      <span v-if="g.done && !it.good" class="typed">{{ it.v.trim() ? `Bạn gõ: ${it.v.trim()}` : 'Bỏ trống' }}</span>
      <input
        v-else v-model="it.v" v-autofocus="i === 0" class="fi" :data-i="i" :disabled="g.done"
        autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"
        :aria-label="`Cách đọc của ${it.k}`" @keydown.enter.prevent="onEnter(i)"
      >
      <span v-if="g.done && !it.good" class="ans">{{ kana.item(it.k).r }}</span>
    </div>
  </div>

  <KanaRoundEnd v-if="g.done" :g="g" />
  <template v-else>
    <p class="sub" style="margin-top:10px">Nhấn Enter để sang ô tiếp theo. Gõ kiểu khác cũng được: si, ti, tu, hu, sya, zya…</p>
    <div class="btns pin">
      <button class="btn" @click="grade">Chấm điểm</button>
      <button class="btn ghost sm" @click="reveal">Tra bảng chữ (trừ nửa điểm)</button>
    </div>
  </template>
</template>

<script setup lang="ts">
import type { FillGame } from '~/composables/kana/useKanaGame'

const props = defineProps<{ g: FillGame }>()
const { kana, filled, timerLabel, cellState, onEnter, limitMs, grade, reveal, toMenu } = useKanaFillView(props)
</script>
