<template>
  <QuizProgress :label="title" :fraction="fraction" :count="count" :started="started" @stop="toMenu" />

  <p class="ask">
    <span class="ttag">{{ st.t === 'type' ? 'Gõ romaji' : 'Chọn đáp án' }}</span>{{ prompt }}
  </p>

  <div class="lcard" :class="cardState">
    <div class="vbig kana"><JpText :markup="verb.masu" /></div>
    <p class="sub">{{ verb.meaning }} · {{ groupName }}</p>
  </div>

  <template v-if="st.t === 'type' && !answered">
    <form autocomplete="off" style="display:flex;gap:10px" @submit.prevent="submit">
      <input
        id="ginp" v-model="typed" v-autofocus class="fi" style="flex:1;min-height:54px;font-size:22px" placeholder="Gõ romaji…"
        autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Thể cần chia, gõ bằng romaji"
      >
      <button class="btn" type="submit">Trả lời</button>
    </form>
    <p class="gprev kana" aria-live="polite">{{ preview }}</p>
    <div class="btns" style="margin-top:10px"><button class="btn ghost sm" @click="giveUp">Không biết</button></div>
  </template>

  <QuizOptions
    v-if="st.t === 'choose'" class="vopts" :options="options" :correct="right" :picked="st.ans"
    :answered="answered" item-class="kana" @pick="answer"
  >
    <template #default="{ value }">{{ value }}</template>
  </QuizOptions>
  <div v-if="st.t === 'choose' && !(answered && !st.ok)" class="btns pin">
    <button class="btn ghost" type="button" :disabled="answered" @click="giveUp">Không biết</button>
  </div>

  <QuizFeedback v-if="answered && !st.ok" title="Chưa đúng" next="Tiếp tục (Enter)" @next="next">
    <p>
      <span class="kana" style="font-weight:700;font-size:20px">{{ right }}</span>
    </p>
    <p v-if="st.t === 'type' && st.ans" class="typed">Bạn gõ: <b class="kana">{{ st.ans }}</b></p>
    <p class="grule">{{ rule }}</p>
  </QuizFeedback>
</template>

<script setup lang="ts">
import type { ConjRun } from '~/composables/grammar/useGrammarGame'

const props = defineProps<{ g: ConjRun }>()
const {
  st, verb, answered, typed, preview, submit, title, count, started, fraction, groupName, prompt, cardState, right, rule, options,
  answer, next, toMenu, giveUp,
} = useConjStepView(props)
</script>
