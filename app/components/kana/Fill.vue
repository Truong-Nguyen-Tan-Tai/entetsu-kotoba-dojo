<script setup lang="ts">
import type { FillGame } from '~/composables/useKanaGame'

const props = defineProps<{ g: FillGame }>()
const { grade, reveal, toMenu } = useKanaGame()
const kana = useKana()
const progress = useProgress()
const filled = computed(() => props.g.items.filter(i => i.v.trim()).length)

/** Enter moves to the next box; on the last box it grades the round. */
function onEnter(i: number) {
  const n = document.querySelector<HTMLInputElement>(`.fi[data-i="${i + 1}"]`)
  if (n) n.focus()
  else grade()
}
</script>

<template>
  <KanaRoundResult v-if="g.done" :g="g" />
  <template v-else>
    <div class="top">
      <span class="t">Điền cách đọc dưới mỗi chữ · {{ filled }}/{{ g.items.length }}</span>
      <button class="btn ghost sm" @click="toMenu">Dừng</button>
    </div>
    <QuizTimerBar
      :tkey="`f${g.uid}`" :ms="progress.limitMs() * g.items.length"
      :label="progress.data.tlim ? `${progress.data.tlim} giây × ${g.items.length} chữ. Hết giờ sẽ tự chấm điểm.` : ''"
    />
  </template>

  <div class="fgrid">
    <div v-for="(it, i) in g.items" :key="it.k" class="fc" :class="g.done ? (it.good ? 'ok' : 'bad') : ''">
      <span class="k kana">{{ it.k }}</span>
      <span class="hn kana">{{ it.hint && !g.done ? 'gợi ý: ' + kana.item(it.k).h : '' }}</span>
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
