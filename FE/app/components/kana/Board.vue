<template>
  <div class="bh">
    <div>
      <h2>Bảng chữ {{ name }} <span class="done50">{{ done50 }}/{{ total }} chữ đạt {{ GOAL }} lần</span></h2>
      <p class="sub">{{ note }}</p>
    </div>
    <button v-if="headerButton === 'hide'" class="btn ghost sm" @click="ui.open = false">Che bảng</button>
    <button v-else-if="headerButton === 'select'" class="btn sm" :class="{ ghost: !selecting }" @click="toggleSelecting">
      {{ selecting ? 'Thoát chọn chữ' : 'Chọn chữ để học' }}
    </button>
  </div>

  <div class="tabs" role="tablist">
    <button
      v-for="t in tabs" :key="t.value" class="tab" :class="{ on: ui.tab === t.value }" role="tab"
      :aria-selected="ui.tab === t.value" @click="ui.tab = t.value"
    >
      {{ t.label }}<small v-if="selecting && t.picked"> ({{ t.picked }})</small>
    </button>
  </div>

  <div v-if="selecting" class="tbl" :style="{ gridTemplateColumns: gridColumns }">
    <div />
    <button v-for="(l, j) in columns" :key="l" class="lineb" :aria-label="`Chọn cả cột ${l}`" @click="pickCol(j)">{{ l }} ↓</button>
    <template v-for="(r, i) in layout.rows" :key="i">
      <button class="lineb" :aria-label="rowLabel(r)" @click="pickRow(i)">
        <svg viewBox="0 0 24 24" width="18" height="18">
          <path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <template v-for="(k, j) in r" :key="j">
        <div v-if="k === '・'" class="blank" />
        <KanaCell v-else :k="k" :state="stateOf(k)" selecting @press="press" />
      </template>
    </template>
  </div>
  <div v-else class="tbl" :class="{ hid: hide }" :style="{ gridTemplateColumns: gridColumns }" :aria-hidden="hide">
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
      <button v-if="ui.selection.length" class="btn ghost sm" @click="clearSelection">Bỏ chọn</button>
      <button class="btn sm" :disabled="!ui.selection.length" @click="memorize">Ghi nhớ</button>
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
    <p>Bảng đang được che để bạn tự nhớ. {{ coverText }}</p>
    <button class="btn sm" @click="reveal">Tra bảng chữ</button>
  </BoardCover>
</template>

<script setup lang="ts">
/** The kana chart of the current script: 4 tabs, covered during rounds, with a mode to pick characters to learn. */
const {
  ui, name, layout, hide, selecting, isTest, done50, note, headerButton, gridColumns, coverText, tabs, columns, total,
  stateOf, press, rowLabel, pickRow, pickCol, toggleSelecting, clearSelection, memorize, reveal,
} = useKanaBoard()
</script>
