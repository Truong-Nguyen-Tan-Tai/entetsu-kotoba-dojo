<script setup lang="ts">
import type { VocabDir, VocabRun } from '~/composables/useVocabGame'

const props = defineProps<{ g: VocabRun }>()
const vg = useVocabGame()
const minna = useMinna()
const progress = useProgress()

const st = computed(() => props.g.steps[props.g.i]!)
const total = computed(() => props.g.steps.length)
const word = (id: number) => minna.word(id)
const title = computed(() => {
  const g = props.g
  const name = g.kind === 'learn'
    ? (g.les !== null ? `Bài ${vg.lessonNo.value} · Nhóm ${g.les + 1}: ${vg.groups.value[g.les]}` : 'Tự chọn')
    : g.kind === 'match' ? 'Ghép cặp' : 'Kiểm tra từ vựng'
  return `${name} · ${Math.min(g.i + 1, total.value)}/${total.value}`
})
const KIND = { choose: 'Chọn đáp án', type: 'Điền âm', match: 'Ghép cặp' } as const
const PROMPT: Record<VocabDir, string> = { j2v: 'Từ này nghĩa là gì?', v2j: 'Chọn từ tiếng Nhật có nghĩa:', read: 'Chữ Hán này đọc là gì?' }

const typed = ref('')
watch(() => props.g.i, () => { typed.value = '' })
function submit() {
  if (canonRomaji(typed.value)) vg.answer(typed.value)
}
</script>

<template>
  <QuizProgress :label="title" :fraction="g.i / total" @stop="vg.toMenu" />

  <template v-if="st.t === 'intro'">
    <p class="sub" style="margin:0 0 10px;font-weight:700;color:var(--ink)">Từ mới ({{ st.ws.length }} từ). Đọc kỹ rồi bắt đầu luyện.</p>
    <div class="vintro">
      <div v-for="w in st.ws" :key="w" class="vi">
        <div class="vj kana"><JpText :markup="word(w).m" /></div>
        <div class="vr">{{ word(w).r }}</div>
        <div class="vv">{{ word(w).vi }}</div>
      </div>
    </div>
    <div class="btns">
      <button id="lgo" v-autofocus class="btn" @click="vg.next">Bắt đầu luyện · {{ total - 1 }} câu (Enter)</button>
    </div>
  </template>

  <template v-else>
    <QuizTimerBar :tkey="`v${g.uid}_${g.i}`" :ms="progress.limitMs() * (st.t === 'match' ? 3 : 1)" />

    <template v-if="st.t === 'match'">
      <p class="sub" style="margin:0 0 10px;font-weight:700;color:var(--ink)"><span class="ttag">{{ KIND.match }}</span>Ghép từ với nghĩa</p>
      <QuizMatchGrid
        :left="st.L" :right="st.R" :got="st.got" :sel-left="g.sl" :sel-right="g.sr" :wrong="g.wr"
        left-class="kana" right-class="lat vlat" @pick="vg.match"
      >
        <template #left="{ value }"><JpText :markup="word(value).m" /></template>
        <template #right="{ value }">{{ word(value).vi }}</template>
      </QuizMatchGrid>
      <QuizFeedback v-if="st.to" title="Hết giờ" next="Tiếp tục (Enter)" @next="vg.next">
        <p>
          Các cặp chưa ghép tính là sai:
          <template v-for="(w, i) in st.left" :key="w">{{ i ? ' · ' : '' }}<span class="kana">{{ word(w).base }}</span> = {{ word(w).vi }}</template>
        </p>
      </QuizFeedback>
    </template>

    <template v-else>
      <p class="sub" style="margin:0 0 10px;font-weight:700;color:var(--ink)">
        <span class="ttag">{{ KIND[st.t] }}</span>{{ st.t === 'type' ? 'Gõ cách đọc (romaji) của từ này' : PROMPT[st.dir] }}<span v-if="st.t === 'choose' && st.rev" class="sub"> (ôn bài cũ)</span>
      </p>

      <div class="lcard" :class="st.ans !== undefined ? (st.ok ? 'ok' : 'bad') : ''">
        <template v-if="st.t === 'type'">
          <div class="vbig kana">{{ word(st.w).kanji ? word(st.w).base : word(st.w).m }}</div>
          <p v-if="word(st.w).kanji" class="sub">{{ st.ans !== undefined ? word(st.w).kana : 'Gợi ý nghĩa: ' + word(st.w).vi }}</p>
          <p v-else class="sub">Nghĩa: {{ word(st.w).vi }}</p>
        </template>
        <div v-else-if="st.dir === 'j2v'" class="vbig kana"><JpText :markup="word(st.w).m" /></div>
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
        <div class="btns" style="margin-top:10px"><button class="btn ghost sm" @click="vg.answer('')">Không biết</button></div>
      </template>

      <QuizOptions
        v-if="st.t === 'choose'" class="vopts" :options="vg.options(st)" :correct="st.w" :picked="st.ans"
        :answered="st.ans !== undefined" :item-class="st.dir === 'j2v' ? 'lat vlat' : 'kana'" @pick="vg.answer"
      >
        <template #default="{ value }">
          <template v-if="st.dir === 'j2v'">{{ word(value).vi }}</template>
          <template v-else-if="st.dir === 'read'">{{ word(value).kana }}</template>
          <JpText v-else :markup="word(value).m" />
        </template>
      </QuizOptions>

      <QuizFeedback v-if="st.ans !== undefined && !st.ok" :title="st.to ? 'Hết giờ' : 'Chưa đúng'" next="Tiếp tục (Enter)" @next="vg.next">
        <p>
          <span class="kana" style="font-weight:700;font-size:20px"><JpText :markup="word(st.w).m" /></span>
          · {{ word(st.w).r }} · <b>{{ word(st.w).vi }}</b>
          <template v-if="st.t === 'type' && !st.to && st.ans"> · bạn gõ <s>{{ st.ans }}</s></template>
        </p>
      </QuizFeedback>
    </template>
  </template>
</template>
