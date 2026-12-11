<script setup lang="ts">
import type { TestGame, TestStyle } from '~/composables/useKanaGame'

const props = defineProps<{ g: TestGame }>()
const { testOptions, testAnswer, testMatch, testNext, toMenu } = useKanaGame()
const kana = useKana()
const progress = useProgress()

const STYLE: Record<TestStyle, string> = { match: 'Ghép cặp', type: 'Điền âm', choose: 'Chọn đáp án' }
const st = computed(() => props.g.steps[props.g.i]!)
const doneN = computed(() => Object.keys(props.g.res).length)
const typed = ref('')

function submit() {
  if (normRomaji(typed.value)) testAnswer(typed.value)
}
watch(() => props.g.i, () => { typed.value = '' })
</script>

<template>
  <KanaTestResult v-if="g.done" :g="g" />
  <template v-else>
    <QuizProgress :label="`Đã kiểm tra ${doneN}/${g.n} chữ`" :fraction="doneN / g.n" @stop="toMenu" />
    <QuizTimerBar :tkey="`t${g.uid}_${g.i}`" :ms="progress.limitMs() * (st.t === 'match' ? 3 : 1)" />

    <template v-if="st.t === 'match'">
      <p class="sub" style="margin:0 0 10px;font-weight:700;color:var(--ink)"><span class="ttag">{{ STYLE.match }}</span>Ghép chữ với cách đọc</p>
      <QuizMatchGrid
        :left="st.L" :right="st.R" :got="st.got" :sel-left="g.sl" :sel-right="g.sr" :wrong="g.wr"
        left-class="kana" right-class="lat" @pick="testMatch"
      >
        <template #left="{ value }">{{ value }}</template>
        <template #right="{ value }">{{ kana.item(value).r }}</template>
      </QuizMatchGrid>
      <QuizFeedback v-if="st.timeout" title="Hết giờ" next="Câu tiếp (Enter)" @next="testNext">
        <p>Các cặp chưa ghép được tính là sai: <span class="kana" style="font-weight:700">{{ st.left!.map(k => k + ' = ' + kana.item(k).r).join(' · ') }}</span></p>
      </QuizFeedback>
    </template>

    <template v-else>
      <p class="sub" style="margin:0 0 10px;font-weight:700;color:var(--ink)">
        <span class="ttag">{{ STYLE[st.t] }}</span>{{ st.t === 'type' ? 'Gõ cách đọc của chữ này' : st.dir === 'k2r' ? 'Chữ này đọc là gì?' : 'Chọn chữ đọc là:' }}
      </p>
      <div class="lcard" :class="st.ans !== undefined ? (st.ok ? 'ok' : 'bad') : ''">
        <div v-if="st.t === 'choose' && st.dir === 'r2k'" class="lbigr">{{ kana.item(st.k).r }}</div>
        <div v-else class="lbig kana">{{ st.k }}</div>
      </div>

      <template v-if="st.t === 'type' && st.ans === undefined">
        <form autocomplete="off" style="display:flex;gap:10px" @submit.prevent="submit">
          <input
            id="tinp" v-model="typed" v-autofocus class="fi" style="flex:1;min-height:54px;font-size:22px" placeholder="Gõ romaji…"
            autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Cách đọc"
          >
          <button class="btn" type="submit">Trả lời</button>
        </form>
        <div class="btns" style="margin-top:10px"><button class="btn ghost sm" @click="testAnswer('')">Không biết</button></div>
      </template>

      <QuizOptions
        v-if="st.t === 'choose'" :options="testOptions(st)" :correct="st.k" :picked="st.ans" :answered="st.ans !== undefined"
        :item-class="st.dir === 'k2r' ? 'lat' : 'kana'" @pick="testAnswer"
      >
        <template #default="{ value }">{{ st.dir === 'k2r' ? kana.item(value).r : value }}</template>
      </QuizOptions>

      <QuizFeedback v-if="st.ans !== undefined && !st.ok" :title="st.timeout ? 'Hết giờ' : 'Chưa đúng'" next="Câu tiếp (Enter)" @next="testNext">
        <p>
          <span class="kana" style="font-weight:700;font-size:20px">{{ st.k }}</span> đọc là <b>{{ kana.item(st.k).r }}</b>
          <template v-if="st.t === 'type' && !st.timeout">
            <template v-if="st.ans"> · bạn gõ <s>{{ st.ans }}</s></template>
            <template v-else> · bạn bỏ trống</template>
          </template>
        </p>
        <p class="kana">{{ kana.item(st.k).m }}</p>
      </QuizFeedback>
    </template>
  </template>
</template>
