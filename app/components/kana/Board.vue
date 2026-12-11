<script setup lang="ts">
/** The katakana chart: 4 tabs, covered during rounds, with a mode to pick characters to learn. */
const { game, ui, inRound, toggleMany, memorizeSelection, reveal } = useKanaGame()
const kana = useKana()
const progress = useProgress()

const ARROW = 'M5 12h13M13 6l6 6-6 6'
const layout = computed(() => kana.layouts[ui.tab])
const hide = computed(() => inRound.value && !ui.open)
const selecting = computed(() => ui.selecting && !inRound.value)
const isTest = computed(() => game.value.m === 'test')
const lessonChars = computed(() => (game.value.m === 'learn' && !selecting.value ? game.value.les.chars : []))
/** The character just answered in a lesson, highlighted on the chart. */
const hit = computed(() => {
  const g = game.value
  return g.m === 'learn' && g.ph === 'quiz' && g.pick ? g.q[g.qi]!.k : null
})
const done50 = computed(() => kana.all.filter(k => progress.kanaCount(k) >= GOAL).length)

function stateOf(k: string) {
  if (selecting.value && ui.selection.includes(k)) return 'pick'
  if (k === hit.value) return 'hit'
  return lessonChars.value.includes(k) ? 'lit' : ''
}
function press(k: string) {
  if (selecting.value) toggleMany([k])
  else ui.detail = k
}
const pickRow = (i: number) => toggleMany(layout.value.rows[i]!)
const pickCol = (j: number) => toggleMany(layout.value.rows.map(r => r[j]).filter((k): k is string => !!k))
const countIn = (s: string) => ui.selection.filter(k => kana.item(k).set === s).length
</script>

<template>
  <div class="bh">
    <div>
      <h2>Bảng chữ Katakana <span class="done50">{{ done50 }}/{{ kana.all.length }} chữ đạt {{ GOAL }} lần</span></h2>
      <p class="sub">
        {{ selecting
          ? 'Chạm vào chữ để chọn lẻ, hoặc bấm mũi tên để chọn cả hàng ngang, bấm a/i/u… để chọn cả cột dọc. Có thể chọn ở nhiều tab.'
          : layout.note }}
      </p>
    </div>
    <template v-if="!(isTest && inRound)">
      <template v-if="inRound">
        <button v-if="ui.open" class="btn ghost sm" @click="ui.open = false">Che bảng</button>
      </template>
      <button v-else class="btn sm" :class="{ ghost: !selecting }" @click="ui.selecting = !ui.selecting">
        {{ selecting ? 'Thoát chọn chữ' : 'Chọn chữ để học' }}
      </button>
    </template>
  </div>

  <div class="tabs" role="tablist">
    <button
      v-for="(info, s) in kana.setInfo" :key="s" class="tab" :class="{ on: ui.tab === s }" role="tab"
      :aria-selected="ui.tab === s" @click="ui.tab = s"
    >
      {{ info[0] }}<small v-if="selecting && countIn(s)"> ({{ countIn(s) }})</small>
    </button>
  </div>

  <div v-if="selecting" class="tbl" :style="{ gridTemplateColumns: `40px repeat(${layout.cols},minmax(0,1fr))` }">
    <div />
    <button v-for="(l, j) in kana.chartColumns[ui.tab]" :key="l" class="lineb" :aria-label="`Chọn cả cột ${l}`" @click="pickCol(j)">{{ l }} ↓</button>
    <template v-for="(r, i) in layout.rows" :key="i">
      <button class="lineb" :aria-label="`Chọn cả hàng ${r.filter(k => k !== '・').join(' ')}`" @click="pickRow(i)">
        <svg viewBox="0 0 24 24" width="18" height="18"><path :d="ARROW" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
      </button>
      <template v-for="(k, j) in r" :key="j">
        <div v-if="k === '・'" class="blank" />
        <KanaCell v-else :k="k" :state="stateOf(k)" selecting @press="press" />
      </template>
    </template>
  </div>
  <div v-else class="tbl" :class="{ hid: hide }" :style="{ gridTemplateColumns: `repeat(${layout.cols},minmax(0,1fr))` }" :aria-hidden="hide">
    <template v-for="(r, i) in layout.rows" :key="i">
      <template v-for="(k, j) in r" :key="j">
        <div v-if="k === '・'" class="blank" />
        <KanaCell v-else :k="k" :state="stateOf(k)" :hidden="hide" @press="press" />
      </template>
    </template>
  </div>

  <div v-if="selecting" class="selbar">
    <div class="selinfo">
      <b>Đã chọn {{ ui.selection.length }} chữ</b>
      <span v-if="ui.selection.length" class="kana">{{ ui.selection.join(' ') }}</span>
      <span v-else>Nên chọn khoảng 5–7 chữ mỗi lần.</span>
    </div>
    <div class="selbtns">
      <button v-if="ui.selection.length" class="btn ghost sm" @click="ui.selection = []">Bỏ chọn</button>
      <button class="btn sm" :disabled="!ui.selection.length" @click="memorizeSelection">Ghi nhớ</button>
    </div>
    <p v-if="ui.selection.length > 10" class="sub" style="width:100%;margin:0">Hơn 10 chữ thì bài sẽ khá dài, bạn có thể chia thành nhiều lần.</p>
  </div>
  <template v-else>
    <p class="legend"><i />Chấm đỏ: chữ bạn hay sai. Chạm vào chữ để xem mẹo nhớ.</p>
    <GoalLegend />
  </template>

  <BoardCover v-if="hide && isTest">
    <p>Bảng chữ được khoá trong lúc làm bài kiểm tra. Làm xong bạn sẽ xem lại được.</p>
  </BoardCover>
  <BoardCover v-else-if="hide">
    <p>
      Bảng đang được che để bạn tự nhớ.
      {{ game.m === 'learn' ? 'Cứ mở ra xem nếu bạn cần, bài học không tính điểm.' : 'Nếu tra bảng, điểm của lượt này chỉ còn một nửa.' }}
    </p>
    <button class="btn sm" @click="reveal">Tra bảng chữ</button>
  </BoardCover>
</template>
