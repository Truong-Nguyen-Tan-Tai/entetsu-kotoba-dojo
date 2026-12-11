<script setup lang="ts">
/** Word list of the chosen lesson, by group; covered during practice and locked during a test. */
const vg = useVocabGame()
const { game, ui, ids, groups, lessonNo } = vg
const minna = useMinna()
const progress = useProgress()

const inRun = computed(() => game.value.m === 'run' && game.value.steps[game.value.i]!.t !== 'intro')
const hide = computed(() => inRun.value && !ui.open)
const locked = computed(() => game.value.m === 'run' && game.value.kind === 'test')
const shown = computed(() => (ui.tab === 'all' ? ids.value : ids.value.filter(i => minna.word(i).l === ui.tab)))
const done50 = computed(() => ids.value.filter(i => progress.vocabCount(i) >= GOAL).length)
const tabs = computed(() => [['all', 'Tất cả'] as const, ...groups.value.map((n, i) => [i, `${i + 1}. ${n}`] as const)])
</script>

<template>
  <div class="bh">
    <div>
      <h2>Danh sách từ vựng <span class="done50">{{ done50 }}/{{ ids.length }} từ đạt {{ GOAL }} lần</span></h2>
      <p class="sub">Bài {{ lessonNo }} · {{ minna.lessons[lessonNo]!.title }}</p>
    </div>
    <button v-if="inRun && ui.open && !locked" class="btn ghost sm" @click="ui.open = false">Che danh sách</button>
  </div>
  <div class="tabs">
    <button v-for="[v, l] in tabs" :key="v" class="tab" :class="{ on: ui.tab === v }" @click="ui.tab = v">{{ l }}</button>
  </div>
  <div class="vlist" :class="{ hid: hide }">
    <div
      v-for="i in shown" :key="i" class="vrow"
      :class="{ full: progress.vocabCount(i) >= GOAL, weak: progress.vocabWeak(i) }"
    >
      <span v-if="progress.vocabStat(i).w" class="wc">{{ progress.vocabStat(i).w > 99 ? '99+' : progress.vocabStat(i).w }}</span>
      <div class="vj kana"><JpText :markup="minna.word(i).m" /></div>
      <div class="vmeta">
        <span class="vr">{{ minna.word(i).r }}</span>
        <span class="vv">{{ minna.word(i).vi }}</span>
        <GoalBar :count="progress.vocabCount(i)" />
      </div>
    </div>
  </div>
  <GoalLegend compact />
  <BoardCover v-if="hide">
    <p v-if="locked">Danh sách bị khoá trong lúc làm bài kiểm tra.</p>
    <template v-else>
      <p>Danh sách đang được che để bạn tự nhớ.</p>
      <button class="btn sm" @click="vg.reveal">Xem danh sách</button>
    </template>
  </BoardCover>
</template>
