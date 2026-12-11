<script setup lang="ts">
import type { FillGame, MatchGame, WrongAnswer } from '~/composables/useKanaGame'

/** After a fill or match round: what was missed, with how to tell it apart, and what to do next. */
const props = defineProps<{ g: FillGame | MatchGame }>()
const { startRound, newRound, toMenu } = useKanaGame()
const kana = useKana()

function help(w: WrongAnswer) {
  const x = kana.item(w.k)
  if (!w.conf) return { text: x.m }
  const c = kana.item(w.conf)
  const group = kana.groups.find(g => g.c.includes(w.k) && g.c.includes(w.conf!))
  const pair = x.base === w.conf || c.base === w.k
    ? (x.set === 'han' || c.set === 'han' ? 'Chú ý vòng tròn ゜ và hai chấm ゛.' : 'Chú ý dấu ゛: có dấu là âm đục.')
    : ''
  return { conf: c, text: group ? group.t : pair || x.m }
}
const retry = () => startRound(props.g.wrong.map(w => w.k))
</script>

<template>
  <template v-if="g.wrong.length">
    <div class="lbl">Những chữ cần ôn (sẽ xuất hiện nhiều hơn ở lượt sau)</div>
    <div class="wl">
      <div v-for="w in g.wrong" :key="w.k" class="wi">
        <span class="k kana">{{ w.k }}</span>
        <div>
          <div class="l1">
            Đáp án: {{ kana.item(w.k).r }}
            <template v-if="w.v"> · bạn {{ g.m === 'fill' ? 'gõ' : 'ghép với' }} <s>{{ w.v }}</s></template>
            <template v-else> · bạn bỏ trống</template>
          </div>
          <div class="l2 kana">
            <template v-if="help(w).conf">
              <span class="vs kana">{{ w.k }} = {{ kana.item(w.k).r }}</span> khác <span class="vs kana">{{ w.conf }} = {{ help(w).conf!.r }}</span><br>
            </template>
            {{ help(w).text }}
          </div>
        </div>
      </div>
    </div>
  </template>
  <div class="btns">
    <button v-if="g.wrong.length" class="btn" @click="retry">Ôn lại {{ g.wrong.length }} chữ sai</button>
    <button class="btn" :class="{ ghost: g.wrong.length }" @click="newRound">Lượt mới</button>
    <button class="btn ghost" @click="toMenu">Đổi cách làm bài</button>
  </div>
</template>
