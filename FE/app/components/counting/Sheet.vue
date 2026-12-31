<template>
  <Teleport to="body">
    <div v-if="sheet" class="mask" @click.self="close">
      <div class="panel vopt csheet" role="dialog" aria-modal="true" aria-labelledby="csheet-title">
        <div class="vopth">
          <span class="cpic"><CountingArt :kind="sheet.look.art" :label="sheet.look.label" /></span>
          <h2 id="csheet-title">{{ sheet.name }} <span v-if="sheet.look.unit" class="kana cunit">{{ sheet.look.unit }}</span></h2>
          <button class="x" type="button" aria-label="Đóng" @click="close">×</button>
        </div>
        <ul>
          <li v-for="r in sheet.rows" :key="r.id" :class="{ irr: r.irregular }">
            <span class="cm">{{ r.meaning }}</span>
            <span class="ck"><b class="kana"><JpText :markup="r.markup" /></b><b v-if="r.irregular" class="eirr" title="Cách đọc đặc biệt"> ⚠</b><small>{{ r.romaji }}</small></span>
            <small v-if="r.note" class="cn"><JpMixed :text="r.note" /></small>
          </li>
        </ul>
        <button v-autofocus class="btn vgo" type="button" @click="learn"><span>{{ sheet.action }}</span><small>{{ sheet.count }} ›</small></button>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
/* The table scrolls; the title and the button stay in sight. */
.panel.csheet{grid-template-rows:auto minmax(0,1fr) auto;gap:16px;width:min(720px,100%);overflow:hidden}
.vopth h2{flex:1}
.cpic{flex:none;width:96px;padding:6px;border-radius:12px;background:var(--prisoft)}
.cunit{font-size:18px;color:var(--pri)}
ul{display:grid;align-content:start;gap:0 24px;margin:0;padding:0 4px 0 0;overflow-y:auto;list-style:none}
li{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);align-items:center;gap:0 12px;padding:8px 6px;border-bottom:1px solid var(--line)}
.cm{font-size:15px;font-weight:600}
.ck b.kana{font-size:20px}
.ck small{display:block;font-size:14px;color:var(--muted)}
.cn{grid-column:1/-1;font-size:14px;color:var(--muted)}
@media(min-width:600px){ul{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style>

<script setup lang="ts">
/** Dialog with one group's readings. Escape (page handler) or a click outside closes it. */
const { sheet, close, learn } = useCountingSheet()
</script>
