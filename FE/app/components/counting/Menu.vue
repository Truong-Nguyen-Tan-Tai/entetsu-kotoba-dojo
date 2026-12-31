<template>
  <h1 class="sr">Số đếm</h1>
  <div class="ctop"><button class="btn2" type="button" @click="openOptions">Tùy chọn</button></div>

  <section v-for="s in sections" :key="s.title" class="csec">
    <h2>{{ s.title }}</h2>
    <div class="cgrid">
      <button v-for="c in s.cards" :key="c.index" type="button" class="ccard" :class="{ done: c.done }" @click="open(c.index)">
        <span class="cart"><CountingArt :kind="c.look.art" :label="c.look.label" /></span>
        <strong>{{ c.name }}</strong>
        <span v-if="c.look.unit" class="kana cunit">{{ c.look.unit }}</span>
        <small>{{ c.done ? '✓ Đã học' : c.count }}</small>
      </button>
    </div>
  </section>

  <CountingSheet />
  <VocabOptions />
</template>

<style scoped>
.ctop{display:flex;position:relative;z-index:1;justify-content:flex-end;margin-top:16px}
.ctop .btn2{width:auto;margin:0}
.csec{margin-top:28px}
/* The first title sits beside the options button. */
.ctop + .csec{margin-top:-34px}
.csec h2{margin:0 0 12px;font-size:20px;line-height:1.3}
.cgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.ccard{display:flex;flex-direction:column;align-items:center;gap:2px;padding:12px 10px 14px;border:1px solid var(--edge);border-radius:var(--rcard);background:var(--card);color:var(--ink);font:inherit;text-align:center;cursor:pointer;transition:transform .15s,border-color .15s}
.ccard:hover{border-color:var(--pri);transform:translateY(-2px)}
.cart{width:100%;margin-bottom:8px;padding:8px;border-radius:12px;background:var(--prisoft)}
.cart svg{max-width:150px;margin:0 auto}
.ccard strong{font-size:16px;line-height:1.3}
.cunit{font-size:16px;color:var(--pri)}
.ccard small{margin-top:auto;font-size:14px;color:var(--muted)}
.ccard.done small{font-weight:700;color:var(--ok)}
@media(min-width:600px){.cgrid{grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:16px}}
@media(prefers-reduced-motion:reduce){.ccard:hover{transform:none}}
</style>

<script setup lang="ts">
/** Menu of the "Số đếm" topic: picture cards instead of the usual list of groups and words. */
const { sections, open, openOptions } = useCountingMenu()
</script>
