<template>
  <template v-if="g.ph === 'intro'">
    <QuizProgress :label="`Giới thiệu ${g.les.chars.length} chữ mới`" :fraction="0" :started="false" @stop="toMenu" />
    <div class="igrid">
      <div v-for="k in g.les.chars" :key="k" class="ic">
        <div class="ik kana">{{ k }}</div>
        <div class="ir">{{ kana.item(k).r }} <span class="kana">· {{ kana.item(k).other }}</span></div>
        <div class="im"><JpMixed :text="kana.item(k).m" /></div>
      </div>
    </div>
    <div v-for="t in tips" :key="t.c" class="tip" style="margin-top:12px">
      <b>Dễ nhầm: <span class="kana">{{ split(t.c) }}</span></b><span><JpMixed :text="t.t" /></span>
    </div>
    <div class="btns pin">
      <button id="lgo" v-autofocus class="btn" @click="advance">Bắt đầu nhận diện · {{ g.q.length }} câu (Enter)</button>
    </div>
  </template>

  <template v-else-if="g.ph === 'quiz'">
    <QuizProgress :label="progressLabel" :fraction="g.qi / g.q.length" :count="progressCount" :started="started" @stop="toMenu" />
    <QuizTimerBar :tkey="timerKey" :ms="limitMs()" />
    <p class="ask">
      {{ k2r ? 'Chữ này đọc là gì?' : 'Chọn chữ đọc là:' }}<span v-if="it.rev" class="sub"> (ôn bài cũ)</span>
    </p>
    <div class="lcard" :class="cardState">
      <div v-if="k2r" class="lbig kana">{{ it.k }}</div>
      <div v-else class="lbigr">{{ kana.item(it.k).r }}</div>
    </div>
    <QuizOptions
      :options="options" :correct="it.k" :picked="g.pick" :answered="!!g.pick" :item-class="k2r ? 'lat' : 'kana'"
      @pick="pick"
    >
      <template #default="{ value }">{{ optionLabel(value) }}</template>
    </QuizOptions>
    <div v-if="!wrong" class="btns pin">
      <button class="btn ghost" type="button" :disabled="!!g.pick" @click="giveUp">Không biết</button>
    </div>
    <QuizFeedback v-if="wrong" :title="timedOut ? 'Hết giờ' : 'Chưa đúng'" next="Tiếp tục (Enter)" @next="advance">
      <p>
        <span class="kana" style="font-weight:700;font-size:20px">{{ it.k }}</span> đọc là <b>{{ kana.item(it.k).r }}</b>
      </p>
      <p><JpMixed :text="kana.item(it.k).m" /></p>
      <p v-if="picked" class="picked">
        Bạn chọn: <span class="kana" style="font-weight:700;font-size:20px">{{ picked.k }}</span> đọc là <b>{{ picked.r }}</b>
      </p>
      <p v-if="picked"><JpMixed :text="picked.m" /></p>
    </QuizFeedback>
  </template>

  <template v-else>
    <QuizResultHead :wrong="g.miss.size" :total="asked">
      <h3>{{ resultTitle }}</h3>
      <p class="sub" style="margin:0 0 6px">
        Bạn vừa học: <span class="kana" style="font-size:20px;font-weight:700;color:var(--ink)">{{ g.les.chars.join(' ') }}</span>
      </p>
      <p class="sub">{{ resultLine }}</p>
      <p v-if="g.miss.size && g.miss.size < asked" class="sub">
        Chữ còn nhầm: <span class="kana" style="color:var(--bad);font-weight:700">{{ [...g.miss].join(' ') }}</span>. Những chữ này sẽ được hỏi nhiều hơn ở các bài sau.
      </p>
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

<script setup lang="ts">
import type { LearnGame } from '~/composables/kana/useKanaGame'

const props = defineProps<{ g: LearnGame }>()
const {
  kana, tips, it, options, k2r, wrong, timedOut, picked, next, progressLabel, progressCount, started, timerKey, cardState, optionLabel, split, asked, resultTitle, resultLine,
  limitMs, pick, giveUp, advance, learnById, toMenu,
} = useKanaLearnView(props)
</script>
