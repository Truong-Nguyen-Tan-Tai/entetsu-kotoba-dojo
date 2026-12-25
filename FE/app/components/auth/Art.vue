<template>
  <svg viewBox="0 0 160 120" aria-hidden="true">
    <circle class="blob" cx="80" cy="62" r="52" />
    <g v-if="kind === 'gate'">
      <!-- A torii: stepping into the dojo. -->
      <path class="ln mu" d="M18 106h124" />
      <path class="ver" d="M22 28q58-12 116 0l-4 9q-54-10-108 0z" />
      <rect class="ink" x="32" y="37" width="96" height="5" rx="2" />
      <rect class="ver" x="40" y="54" width="80" height="7" rx="2" />
      <rect class="gd" x="73" y="41" width="14" height="14" rx="2" />
      <rect class="ver" x="49" y="42" width="10" height="62" rx="2" />
      <rect class="ver" x="101" y="42" width="10" height="62" rx="2" />
      <rect class="ink" x="46" y="100" width="16" height="6" rx="2" />
      <rect class="ink" x="98" y="100" width="16" height="6" rx="2" />
      <path class="gd" d="M136 66l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
      <path class="gd" d="M24 58l2.5 5 5 2.5-5 2.5-2.5 5-2.5-5-5-2.5 5-2.5z" />
    </g>
    <g v-else>
      <!-- A name tag on a cord: signing up to the dojo. -->
      <path class="ln pl" d="M66 30l14-20 14 20" />
      <g transform="rotate(-6 80 62)">
        <rect class="bg sk" x="34" y="28" width="92" height="66" rx="12" />
        <path class="p" d="M34 40a12 12 0 0 1 12-12h68a12 12 0 0 1 12 12v8H34z" />
        <text class="kana on" x="80" y="44" text-anchor="middle" font-size="12" font-weight="700">ようこそ</text>
        <text class="kana ink" x="80" y="72" text-anchor="middle" font-size="18" font-weight="700">なまえ</text>
        <path class="ln mu" d="M50 84h60" />
      </g>
      <g transform="rotate(35 128 74)">
        <rect class="gd" x="122" y="42" width="12" height="44" rx="2" />
        <path class="ink" d="M122 86h12l-6 12z" />
        <rect class="ver" x="122" y="36" width="12" height="8" rx="2" />
      </g>
      <path class="gd" d="M26 22l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
      <path class="gd" d="M30 92l2.5 5 5 2.5-5 2.5-2.5 5-2.5-5-5-2.5 5-2.5z" />
    </g>
  </svg>
</template>

<style scoped>
.blob{fill:var(--prisoft);opacity:.7}
.p{fill:var(--pri)}.bg{fill:var(--bg)}.ink{fill:var(--ink)}.on{fill:var(--onpri)}
.gd{fill:var(--goldart)}.ver{fill:var(--ver)}
.sk{stroke:var(--pri);stroke-width:3}
.ln{fill:none;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
.mu{stroke:var(--line)}.pl{stroke:var(--pri)}
</style>

<script setup lang="ts">
/** Illustrations for the sign-in (`gate`) and sign-up (`tag`) screens, in the style of the home tiles. */
defineProps<{ kind: 'gate' | 'tag' }>()
</script>
