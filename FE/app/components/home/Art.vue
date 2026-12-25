<template>
  <svg viewBox="0 0 160 120" aria-hidden="true">
    <circle class="blob" cx="80" cy="62" r="50" />
    <g v-if="kind === 'challenge'">
      <path class="gd" d="M56 22h48v22a24 24 0 0 1-48 0z" />
      <path class="gdl ln" d="M56 30H46a12 12 0 0 0 14 18M104 30h10a12 12 0 0 1-14 18" />
      <rect class="gd" x="75" y="66" width="10" height="14" />
      <rect class="p" x="60" y="80" width="40" height="12" rx="4" />
      <path class="bg" d="M80 30l3.5 7 7.5 1-5.5 5 1.5 7.5-7-3.5-7 3.5 1.5-7.5-5.5-5 7.5-1z" />
      <path class="ver" d="M30 30l8 14h-6l4 14-12-18h7z" />
      <path class="ver" d="M130 30l-8 14h6l-4 14 12-18h-7z" />
    </g>
    <g v-else-if="kind === 'editWords'">
      <!-- A card being written: romaji in, kana out. -->
      <rect class="bg sk" x="30" y="30" width="100" height="62" rx="10" />
      <text class="ink" x="44" y="54" font-size="14" font-weight="700">kaisha</text>
      <path class="ln mu" d="M44 62h72" />
      <text class="kana p" x="80" y="84" text-anchor="middle" font-size="20" font-weight="700">かいしゃ</text>
      <g transform="rotate(35 128 46)">
        <rect class="gd" x="122" y="14" width="12" height="40" rx="2" />
        <path class="ink" d="M122 54h12l-6 11z" />
      </g>
    </g>
    <g v-else-if="kind === 'editCount'">
      <!-- A calendar page: days, months, weekdays. -->
      <rect class="bg sk" x="42" y="24" width="76" height="74" rx="10" />
      <path class="ver" d="M42 34a10 10 0 0 1 10-10h56a10 10 0 0 1 10 10v10H42z" />
      <text class="kana on" x="80" y="40" text-anchor="middle" font-size="11" font-weight="700">ついたち</text>
      <text class="ink" x="80" y="84" text-anchor="middle" font-size="34" font-weight="800">1</text>
      <path class="gd" d="M132 20l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" />
    </g>
    <g v-else-if="kind === 'editPattern'">
      <!-- Sentence blocks: N は N です. -->
      <rect class="ps sk" x="20" y="46" width="34" height="28" rx="8" />
      <rect class="bg sk" x="60" y="46" width="28" height="28" rx="8" />
      <rect class="ps sk" x="94" y="46" width="46" height="28" rx="8" />
      <text class="ink" x="37" y="66" text-anchor="middle" font-size="15" font-weight="800">N</text>
      <text class="kana p" x="74" y="66" text-anchor="middle" font-size="16" font-weight="700">は</text>
      <text class="kana ink" x="117" y="66" text-anchor="middle" font-size="14" font-weight="700">です</text>
      <path class="gd" d="M30 22l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
    </g>
    <g v-else>
      <rect class="bg sk" x="44" y="22" width="72" height="80" rx="14" />
      <text class="kana p" x="80" y="80" text-anchor="middle" font-size="52" font-weight="700">{{ kind === 'hira' ? 'あ' : 'ア' }}</text>
      <path class="gd" d="M126 18l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" />
    </g>
  </svg>
</template>

<style scoped>
.blob{fill:var(--prisoft);opacity:.7}
.p{fill:var(--pri)}.ps{fill:var(--prisoft)}.bg{fill:var(--bg)}.ink{fill:var(--ink)}.on{fill:var(--onpri)}
.gd{fill:var(--goldart)}.ver{fill:var(--ver)}
.sk{stroke:var(--pri);stroke-width:3}
.ln{fill:none;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
.okl{stroke:var(--ok)}.mu{stroke:var(--line)}.gdl{stroke:var(--goldart)}
</style>

<script setup lang="ts">
import type { TileArt } from '~/composables/home/useHome'

/** Illustrations for the home and alphabet tiles, coloured from the theme variables so they work in light and dark. */
defineProps<{ kind: TileArt }>()
</script>
