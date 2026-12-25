<template>
  <KanaTestResult v-if="g.done" :g="g" />
  <template v-else>
    <QuizProgress :label="`Đã kiểm tra ${doneN}/${g.n} chữ`" :fraction="doneN / g.n" @stop="toMenu" />
    <QuizTimerBar :tkey="`t${g.uid}_${g.i}`" :ms="timerMs" />

    <template v-if="st.t === 'match'">
      <p class="sub" style="margin:0 0 10px;font-weight:700;color:var(--ink)"><span class="ttag">{{ styles.match }}</span>Ghép chữ với cách đọc</p>
      <QuizMatchGrid
        :left="st.L" :right="st.R" :got="st.got" :sel-left="g.sl" :sel-right="g.sr" :wrong="g.wr"
        left-class="kana" right-class="lat" @pick="match"
      >
        <template #left="{ value }">{{ value }}</template>
        <template #right="{ value }">{{ kana.item(value).r }}</template>
      </QuizMatchGrid>
      <QuizFeedback v-if="st.timeout" title="Hết giờ" next="Câu tiếp (Enter)" @next="next">
        <p>Các cặp chưa ghép được tính là sai: <span class="kana" style="font-weight:700">{{ timedOutPairs }}</span></p>
      </QuizFeedback>
    </template>

    <template v-else>
      <p class="sub" style="margin:0 0 10px;font-weight:700;color:var(--ink)">
        <span class="ttag">{{ styles[st.t] }}</span>{{ prompt }}
      </p>
      <div class="lcard" :class="cardState">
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
        <div class="btns" style="margin-top:10px"><button class="btn ghost sm" @click="answer('')">Không biết</button></div>
      </template>

      <QuizOptions
        v-if="st.t === 'choose'" :options="options(st)" :correct="st.k" :picked="st.ans" :answered="st.ans !== undefined"
        :item-class="st.dir === 'k2r' ? 'lat' : 'kana'" @pick="answer"
      >
        <template #default="{ value }">{{ optionLabel(value) }}</template>
      </QuizOptions>

      <QuizFeedback v-if="st.ans !== undefined && !st.ok" :title="st.timeout ? 'Hết giờ' : 'Chưa đúng'" next="Câu tiếp (Enter)" @next="next">
        <p>
          <span class="kana" style="font-weight:700;font-size:20px">{{ st.k }}</span> đọc là <b>{{ kana.item(st.k).r }}</b>
          <template v-if="st.t === 'type' && !st.timeout">
            <template v-if="st.ans"> · bạn gõ <s>{{ st.ans }}</s></template>
            <template v-else> · bạn bỏ trống</template>
          </template>
        </p>
        <p><JpMixed :text="kana.item(st.k).m" /></p>
      </QuizFeedback>
    </template>
  </template>
</template>

<script setup lang="ts">
import type { TestGame } from '~/composables/kana/useKanaGame'

const props = defineProps<{ g: TestGame }>()
const {
  kana, st, doneN, timerMs, prompt, cardState, timedOutPairs, options, optionLabel, typed, submit,
  styles, answer, match, next, toMenu,
} = useKanaTestView(props)
</script>
