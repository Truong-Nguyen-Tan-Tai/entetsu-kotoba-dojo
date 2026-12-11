<script setup lang="ts">
import type { LearnGame } from '~/composables/useKanaGame'

const props = defineProps<{ g: LearnGame }>()
const { learnOptions, learnPick, learnNext, learnById, nextLesson, toMenu } = useKanaGame()
const kana = useKana()
const progress = useProgress()

/** Confusable groups with at least two characters in this lesson. */
const tips = computed(() => kana.groups.filter(gr => [...gr.c].filter(c => props.g.les.chars.includes(c)).length >= 2))
const it = computed(() => props.g.q[props.g.qi]!)
const opts = computed(() => learnOptions(props.g, it.value))
const k2r = computed(() => it.value.dir === 'k2r')
const wrong = computed(() => !!props.g.pick && props.g.pick !== it.value.k)
const timedOut = computed(() => props.g.pick === TIMED_OUT)
const next = computed(() => nextLesson())
</script>

<template>
  <template v-if="g.ph === 'intro'">
    <QuizProgress :label="`Giới thiệu ${g.les.chars.length} chữ mới`" :fraction="0" @stop="toMenu" />
    <div class="igrid">
      <div v-for="k in g.les.chars" :key="k" class="ic">
        <div class="ik kana">{{ k }}</div>
        <div class="ir">{{ kana.item(k).r }} <span class="kana">· {{ kana.item(k).h }}</span></div>
        <div class="im kana">{{ kana.item(k).m }}</div>
      </div>
    </div>
    <div v-for="t in tips" :key="t.c" class="tip warn" style="margin-top:12px">
      <b>Dễ nhầm: <span class="kana">{{ t.c.split('').join(' / ') }}</span></b><span class="kana">{{ t.t }}</span>
    </div>
    <div class="btns">
      <button id="lgo" v-autofocus class="btn" @click="learnNext">Bắt đầu nhận diện · {{ g.q.length }} câu (Enter)</button>
    </div>
  </template>

  <template v-else-if="g.ph === 'quiz'">
    <QuizProgress :label="`Luyện tập ${Math.min(g.qi + 1, g.q.length)}/${g.q.length}`" :fraction="g.qi / g.q.length" @stop="toMenu" />
    <QuizTimerBar :tkey="`l${g.uid}_${g.qi}`" :ms="progress.limitMs()" />
    <p class="sub" style="margin:0 0 8px;font-weight:700;color:var(--ink)">
      {{ k2r ? 'Chữ này đọc là gì?' : 'Chọn chữ đọc là:' }}<span v-if="it.rev" class="sub"> (ôn bài cũ)</span>
    </p>
    <div class="lcard" :class="g.pick ? (wrong ? 'bad' : 'ok') : ''">
      <div v-if="k2r" class="lbig kana">{{ it.k }}</div>
      <div v-else class="lbigr">{{ kana.item(it.k).r }}</div>
    </div>
    <QuizOptions
      :options="opts" :correct="it.k" :picked="g.pick" :answered="!!g.pick" :item-class="k2r ? 'lat' : 'kana'"
      @pick="learnPick"
    >
      <template #default="{ value }">{{ k2r ? kana.item(value).r : value }}</template>
    </QuizOptions>
    <QuizFeedback v-if="wrong" :title="timedOut ? 'Hết giờ' : 'Chưa đúng'" next="Tiếp tục (Enter)" @next="learnNext">
      <p>
        <span class="kana" style="font-weight:700;font-size:20px">{{ it.k }}</span> đọc là <b>{{ kana.item(it.k).r }}</b>
        <template v-if="!k2r && !timedOut"> · còn <span class="kana">{{ g.pick }}</span> đọc là {{ kana.item(g.pick!).r }}</template>
      </p>
      <p class="kana">{{ kana.item(it.k).m }}</p>
    </QuizFeedback>
  </template>

  <template v-else>
    <QuizResultHead :stamp="g.miss.size ? 'ganbatte' : 'yoku'">
      <h3>Xong bài!</h3>
      <p class="sub" style="margin:0 0 6px">
        Bạn vừa học: <span class="kana" style="font-size:20px;font-weight:700;color:var(--ink)">{{ g.les.chars.join(' ') }}</span>
      </p>
      <p v-if="g.miss.size" class="sub">
        Chữ còn nhầm: <span class="kana" style="color:var(--bad);font-weight:700">{{ [...g.miss].join(' ') }}</span>. Những chữ này sẽ được hỏi nhiều hơn ở các bài sau.
      </p>
      <p v-else class="sub">Không sai câu nào.</p>
    </QuizResultHead>
    <div class="btns">
      <button v-if="next && !g.les.custom" id="lgo" v-autofocus class="btn" @click="learnById(next.id)">
        Bài tiếp: <span class="kana">{{ next.chars.slice(0, 5).join(' ') }}{{ next.chars.length > 5 ? ' …' : '' }}</span>
      </button>
      <button class="btn ghost" @click="learnById(g.les.id)">Học lại bài này</button>
      <button class="btn ghost" @click="toMenu">Danh sách bài</button>
    </div>
  </template>
</template>
