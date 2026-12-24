<template>
  <QuizResultHead :wrong="wrong.length" :total="total">
    <h3>{{ title }}</h3>
    <div class="nums">
      <span class="c-ok"><b>{{ ok }}</b> đúng</span>
      <span class="c-bad"><b>{{ wrong.length }}</b> sai</span>
    </div>
  </QuizResultHead>

  <template v-if="wrong.length">
    <div class="lbl">Câu cần ôn (sẽ xuất hiện nhiều hơn ở lượt sau)</div>
    <div class="wl">
      <div v-for="w in wrong" :key="w.key" class="wi">
        <span class="k kana vwk"><JpText :markup="w.masu" /></span>
        <div>
          <div class="l1">{{ w.form }}: <b class="kana">{{ w.right }}</b> · {{ w.meaning }}</div>
          <div class="l2">{{ w.rule }}</div>
        </div>
      </div>
    </div>
  </template>

  <div class="btns">
    <button v-if="wrong.length" id="lgo" v-autofocus class="btn" @click="retryWrong">Luyện lại {{ wrong.length }} câu sai</button>
    <button class="btn" :class="{ ghost: wrong.length }" @click="again">Lượt mới</button>
    <button class="btn ghost" @click="toMenu">Về menu</button>
  </div>
</template>

<script setup lang="ts">
import type { ConjRun } from '~/composables/grammar/useGrammarGame'

const props = defineProps<{ g: ConjRun }>()
const { ok, total, wrong, title, again, retryWrong, toMenu } = useGrammarEnd(props)
</script>
