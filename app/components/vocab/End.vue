<script setup lang="ts">
import type { VocabRun } from '~/composables/useVocabGame'

const props = defineProps<{ g: VocabRun }>()
const vg = useVocabGame()
const minna = useMinna()
const progress = useProgress()

const answers = computed(() => Object.values(props.g.res))
const ok = computed(() => answers.value.filter(Boolean).length)
const pct = computed(() => (answers.value.length ? Math.round(ok.value / answers.value.length * 100) : 100))
const wrong = computed(() => vg.wrongIds(props.g))
const next = computed(() => (props.g.kind === 'learn' && props.g.les !== null ? vg.nextGroup() : -1))
const best = computed(() => progress.data.vtests[vg.lessonNo.value])
const title = computed(() => {
  if (props.g.kind === 'test') return (props.g.rec ? 'Kết quả tốt nhất! ' : '') + pct.value + '%'
  return props.g.kind === 'match' ? 'Xong lượt ghép' : 'Xong bài!'
})
</script>

<template>
  <QuizResultHead :stamp="pct >= 80 ? 'goukaku' : 'ganbatte'">
    <h3>{{ title }}</h3>
    <div class="nums">
      <span class="c-ok"><b>{{ ok }}</b> đúng</span>
      <span class="c-bad"><b>{{ wrong.length }}</b> sai</span>
      <span v-if="g.kind === 'test' && best"><b>{{ best.best }}%</b> tốt nhất</span>
    </div>
  </QuizResultHead>

  <template v-if="wrong.length">
    <div class="lbl">Từ cần ôn (sẽ xuất hiện nhiều hơn ở lượt sau)</div>
    <div class="wl">
      <div v-for="w in wrong" :key="w" class="wi">
        <span class="k kana vwk"><JpText :markup="minna.word(w).m" /></span>
        <div>
          <div class="l1">{{ minna.word(w).r }}</div>
          <div class="l2">{{ minna.word(w).vi }}</div>
        </div>
      </div>
    </div>
  </template>

  <div class="btns">
    <button v-if="next >= 0" id="lgo" v-autofocus class="btn" @click="vg.startLearn(next)">Nhóm tiếp: {{ vg.groups.value[next] }}</button>
    <button v-if="wrong.length" class="btn" :class="{ ghost: next >= 0 }" @click="vg.startLearn(null, wrong)">Học lại {{ wrong.length }} từ sai</button>
    <button v-if="g.kind === 'learn' && g.les !== null" class="btn ghost" @click="vg.startLearn(g.les)">Học lại bài này</button>
    <button v-if="g.kind === 'test'" class="btn ghost" @click="vg.startTest">Làm lại bài kiểm tra</button>
    <button v-if="g.kind === 'match'" class="btn ghost" @click="vg.startMatch">Lượt ghép mới</button>
    <button class="btn ghost" @click="vg.toMenu">Về menu</button>
  </div>
</template>
