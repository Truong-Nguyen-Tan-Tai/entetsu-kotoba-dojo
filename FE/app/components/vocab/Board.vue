<template>
  <div class="bh">
    <div>
      <h2>Danh sách từ vựng</h2>
      <p class="sub">{{ lessonTitle }}</p>
    </div>
    <button v-if="canHide" class="btn ghost sm" @click="ui.open = false">Che danh sách</button>
  </div>
  <div class="vtools" :class="{ hid: hide }">
    <label v-if="!showPatterns" class="vsearch">
      <span class="sr">Tìm trong danh sách</span>
      <AppIcon name="search" />
      <input v-model="ui.q" type="search" placeholder="Tìm từ, nghĩa, romaji…" autocomplete="off">
    </label>
    <div class="chips vfilter">
      <button
        v-for="t in tabs" :key="String(t.value)" type="button" class="chipx sm" :class="[t.cls, { on: t.on }]"
        :aria-pressed="t.on" @click="setTab(t.value)"
      >
        {{ t.label }}<small>{{ t.n }}</small>
      </button>
    </div>
  </div>
  <PatternList v-if="showPatterns" :class="{ hid: hide }" :patterns="patterns" />
  <div v-else class="vlist" :class="{ hid: hide }">
    <div class="vcols" aria-hidden="true"><span>Từ</span><span>Nghĩa</span><span>Mức thuộc</span></div>
    <div v-for="r in rows" :key="r.id" class="vrow" :class="r.flags">
      <div class="vj kana"><JpText :markup="r.word.m" /></div>
      <div class="vmeta">
        <span class="vv"><b v-if="r.word.irregular" class="eirr" :title="r.word.note || 'Cách đọc đặc biệt'">⚠ </b>{{ r.word.vi }}<small v-if="r.word.note" class="vnote"> ({{ r.word.note }})</small></span>
        <span class="vr">{{ r.word.r }}</span>
      </div>
      <div class="vlvl">
        <span class="vcount">{{ r.level }}<b v-if="r.wrongs" class="badge-bad">{{ r.wrongs }}</b></span>
        <GoalBar :count="r.count" />
      </div>
    </div>
    <p v-if="empty" class="sub">Không có từ nào khớp.</p>
  </div>
  <GoalLegend v-if="!showPatterns" compact bars />
  <BoardCover v-if="hide">
    <p v-if="locked">Danh sách bị khoá trong lúc làm bài kiểm tra.</p>
    <template v-else>
      <p>Danh sách đang được che để bạn tự nhớ.</p>
      <button class="btn sm" @click="reveal">Xem danh sách</button>
    </template>
  </BoardCover>
</template>

<script setup lang="ts">
/** Word list of the chosen lesson: search, filter chips, rows with the learning level; covered during practice and locked during a test. */
const { ui, hide, locked, lessonTitle, tabs, rows, showPatterns, patterns, empty, setTab, canHide, reveal } = useVocabBoard()
</script>
