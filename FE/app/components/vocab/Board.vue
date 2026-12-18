<template>
  <div class="bh">
    <div>
      <h2>Danh sách từ vựng <span class="done50">{{ done50 }}/{{ total }} từ đạt {{ GOAL }} lần</span></h2>
      <p class="sub">{{ lessonTitle }}</p>
    </div>
    <button v-if="canHide" class="btn ghost sm" @click="ui.open = false">Che danh sách</button>
  </div>
  <div class="tabs">
    <button v-for="t in tabs" :key="t.value" class="tab" :class="{ on: ui.tab === t.value }" @click="ui.tab = t.value">{{ t.label }}</button>
  </div>
  <PatternList v-if="showPatterns" :class="{ hid: hide }" :patterns="patterns" />
  <div v-else class="vlist" :class="{ hid: hide }">
    <div v-for="r in rows" :key="r.id" class="vrow" :class="r.flags">
      <span v-if="r.wrongs" class="wc">{{ r.wrongs }}</span>
      <div class="vj kana"><JpText :markup="r.word.m" /></div>
      <div class="vmeta">
        <span class="vr">{{ r.word.r }}</span>
        <span class="vv"><b v-if="r.word.irregular" class="eirr" :title="r.word.note || 'Cách đọc đặc biệt'">⚠ </b>{{ r.word.vi }}<small v-if="r.word.note" class="vnote"> ({{ r.word.note }})</small></span>
        <GoalBar :count="r.count" />
      </div>
    </div>
  </div>
  <GoalLegend compact />
  <BoardCover v-if="hide">
    <p v-if="locked">Danh sách bị khoá trong lúc làm bài kiểm tra.</p>
    <template v-else>
      <p>Danh sách đang được che để bạn tự nhớ.</p>
      <button class="btn sm" @click="reveal">Xem danh sách</button>
    </template>
  </BoardCover>
</template>

<script setup lang="ts">
/** Word list of the chosen lesson, by group; covered during practice and locked during a test. */
const { ui, hide, locked, done50, lessonTitle, tabs, rows, total, canHide, reveal, showPatterns, patterns } = useVocabBoard()
</script>
