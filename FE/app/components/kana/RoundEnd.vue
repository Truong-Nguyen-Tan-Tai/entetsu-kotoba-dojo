<template>
  <template v-if="g.wrong.length">
    <div class="lbl">Những chữ cần ôn (sẽ xuất hiện nhiều hơn ở lượt sau)</div>
    <div class="wl">
      <div v-for="w in g.wrong" :key="w.k" class="wi">
        <span class="k kana">{{ w.k }}</span>
        <div>
          <div class="l1">
            Đáp án: {{ kana.item(w.k).r }}
            <template v-if="w.v"> · bạn {{ verb }} <s>{{ w.v }}</s></template>
            <template v-else> · bạn bỏ trống</template>
          </div>
          <div class="l2">
            <template v-if="help(w).conf">
              <span class="vs"><JpMixed :text="`${w.k} = ${kana.item(w.k).r}`" /></span> khác <span class="vs"><JpMixed :text="`${w.conf} = ${help(w).conf!.r}`" /></span><br>
            </template>
            <JpMixed :text="help(w).text" />
          </div>
        </div>
      </div>
    </div>
  </template>
  <div class="btns">
    <button v-if="g.wrong.length" class="btn" @click="retry">Ôn lại {{ g.wrong.length }} chữ sai</button>
    <button class="btn" :class="{ ghost: g.wrong.length }" @click="newRound">{{ newRoundLabel }}</button>
    <button class="btn ghost" @click="toMenu">Đổi cách làm bài</button>
  </div>
</template>

<script setup lang="ts">
import type { FillGame, MatchGame } from '~/composables/kana/useKanaGame'

/** After a fill or match round: what was missed and what to do next. */
const props = defineProps<{ g: FillGame | MatchGame }>()
const { kana, help, verb, retry, newRound, newRoundLabel, toMenu } = useKanaRoundEnd(props)
</script>
