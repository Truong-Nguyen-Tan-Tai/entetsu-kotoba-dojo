<template>
  <QuizProgress :label="title" :fraction="g.i / total" :count="count" :started="started" @stop="toMenu" />

  <template v-if="st.t === 'intro'">
    <p class="ask">Từ mới ({{ st.ws.length }} từ). Đọc kỹ rồi bắt đầu luyện.</p>
    <div class="vintro">
      <div v-for="w in st.ws" :key="w" class="vi">
        <div class="vj kana"><JpText :markup="word(w).m" /></div>
        <div class="vr">{{ word(w).r }}</div>
        <div class="vv">{{ word(w).vi }}</div>
      </div>
    </div>
    <div class="btns pin">
      <button id="lgo" v-autofocus class="btn" @click="next">Bắt đầu luyện · {{ total - 1 }} câu (Enter)</button>
    </div>
  </template>

  <template v-else>
    <QuizTimerBar :tkey="`v${g.uid}_${g.i}`" :ms="timerMs" />

    <template v-if="st.t === 'match'">
      <p class="ask"><span class="ttag">{{ kinds.match }}</span>Ghép từ với nghĩa</p>
      <QuizMatchGrid
        :left="st.L" :right="st.R" :got="st.got" :sel-left="g.sl" :sel-right="g.sr" :wrong="g.wr" :missed="st.left"
        left-class="kana" right-class="lat vlat" @pick="match"
      >
        <template #left="{ value }"><JpText :markup="word(value).m" /></template>
        <template #right="{ value }">{{ word(value).vi }}</template>
      </QuizMatchGrid>
      <QuizFeedback v-if="st.to" title="Hết giờ" next="Tiếp tục (Enter)" @next="next">
        <p>
          Các cặp chưa ghép tính là sai:
          <template v-for="(w, i) in st.left" :key="w">{{ i ? ' · ' : '' }}<span class="kana">{{ word(w).base }}</span> = {{ word(w).vi }}</template>
        </p>
      </QuizFeedback>
    </template>

    <template v-else>
      <p class="ask">
        <span class="ttag">{{ kinds[st.t] }}</span>{{ prompt }}<span v-if="st.t === 'choose' && st.rev" class="sub"> (ôn bài cũ)</span>
      </p>

      <div class="lcard" :class="cardState">
        <template v-if="st.t === 'type'">
          <div class="vbig kana">{{ word(st.w).kanji ? word(st.w).base : word(st.w).m }}</div>
          <p v-if="word(st.w).kanji" class="sub">{{ st.ans !== undefined ? word(st.w).kana : 'Gợi ý nghĩa: ' + word(st.w).vi }}</p>
          <p v-else class="sub">Nghĩa: {{ word(st.w).vi }}</p>
        </template>
        <template v-else-if="st.dir === 'j2v'">
          <div class="vbig kana"><JpText :markup="word(st.w).m" /></div>
          <p v-if="word(st.w).r" class="vbigr">{{ word(st.w).r }}</p>
        </template>
        <div v-else-if="st.dir === 'read'" class="vbig kana">{{ word(st.w).base }}</div>
        <div v-else class="vbigv">{{ word(st.w).vi }}</div>
      </div>

      <template v-if="st.t === 'type' && st.ans === undefined">
        <form autocomplete="off" style="display:flex;gap:10px" @submit.prevent="submit">
          <input
            id="vinp" v-model="typed" v-autofocus class="fi" style="flex:1;min-height:54px;font-size:22px" placeholder="Gõ romaji…"
            autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Cách đọc"
          >
          <button class="btn" type="submit">Trả lời</button>
        </form>
        <div class="btns" style="margin-top:10px"><button class="btn ghost sm" @click="answer('')">Không biết</button></div>
      </template>

      <QuizOptions
        v-if="st.t === 'choose'" class="vopts" :options="options(st)" :correct="st.w" :picked="st.ans"
        :answered="st.ans !== undefined" :item-class="st.dir === 'j2v' ? 'lat vlat' : 'kana'" @pick="answer"
      >
        <template #default="{ value }">
          <template v-if="st.dir === 'j2v'">{{ word(value).vi }}</template>
          <template v-else-if="st.dir === 'read'">{{ word(value).kana }}</template>
          <JpText v-else :markup="word(value).m" />
        </template>
      </QuizOptions>
      <div v-if="st.t === 'choose' && !(st.ans !== undefined && !st.ok)" class="btns pin">
        <button class="btn ghost" type="button" :disabled="st.ans !== undefined" @click="answer('')">Không biết</button>
      </div>

      <QuizFeedback v-if="st.ans !== undefined && !st.ok" :title="st.to ? 'Hết giờ' : 'Chưa đúng'" next="Tiếp tục (Enter)" @next="next">
        <p>
          <span class="kana" style="font-weight:700;font-size:20px"><JpText :markup="word(st.w).m" /></span>
          · {{ word(st.w).r }} · <b>{{ word(st.w).vi }}</b>
        </p>
        <p v-if="st.t === 'type' && st.ans" class="typed">Bạn gõ: <b>{{ st.ans }}</b></p>
        <p v-if="picked" class="picked">
          Bạn chọn: <span class="kana" style="font-weight:700;font-size:20px"><JpText :markup="picked.m" /></span>
          <template v-if="picked.r"> · {{ picked.r }}</template> · <b>{{ picked.vi }}</b>
        </p>
      </QuizFeedback>
    </template>
  </template>
</template>

<script setup lang="ts">
import type { VocabRun } from '~/composables/vocab/useVocabGame'

const props = defineProps<{ g: VocabRun }>()
const {
  st, total, title, count, started, timerMs, prompt, cardState, picked, typed, submit, kinds, word, options, answer, match, next, toMenu,
} = useVocabStepView(props)
</script>
