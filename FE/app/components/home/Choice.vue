<template>
  <NuxtLink :to="choice.to" class="choice">
    <svg viewBox="0 0 64 64" width="64" height="64" :class="`i-${choice.icon}`" aria-hidden="true">
      <rect class="ground" width="64" height="64" rx="18" />
      <template v-if="choice.icon === 'vocab'">
        <rect class="tint" x="13" y="19" width="30" height="24" rx="5" transform="rotate(-10 28 31)" />
        <rect class="paper" x="19" y="22" width="32" height="25" rx="5" />
        <text class="kana own" x="35" y="40" font-size="15">こと</text>
      </template>
      <template v-else-if="choice.icon === 'homework'">
        <rect class="paper" x="17" y="13" width="30" height="38" rx="5" />
        <path class="tick" d="m23 24 3 3 5-6M23 37l3 3 5-6" /><path class="line" d="M35 25h7M35 38h7" />
      </template>
      <template v-else-if="choice.icon === 'kana'">
        <rect class="paper" x="11" y="17" width="24" height="24" rx="6" /><rect class="dark" x="29" y="25" width="24" height="24" rx="6" />
        <text class="kana ink" x="23" y="35" font-size="16">あ</text><text class="kana white" x="41" y="43" font-size="16">ア</text>
      </template>
      <template v-else>
        <rect class="paper" x="6" y="24" width="31" height="17" rx="5" /><rect class="tint" x="40" y="24" width="18" height="17" rx="5" />
        <text class="kana own" x="21.5" y="37" font-size="12">たべ</text><text class="kana own" x="49" y="37" font-size="12">て</text>
      </template>
    </svg>
    <span><strong>{{ choice.title }}</strong><small>{{ choice.text }}</small></span>
  </NuxtLink>
</template>

<style scoped>
.i-vocab{--g:var(--tile-vocab);--b:var(--tile-vocab2)}
.i-homework{--g:var(--tile-homework);--b:var(--tile-homework2)}
.i-kana{--g:var(--tile-kana)}
.i-grammar{--g:var(--tile-grammar);--b:var(--tile-grammar2)}
.ground{fill:var(--g)}.tint{fill:var(--b)}.paper,.white{fill:var(--tile-paper)}.dark,.ink{fill:var(--tile-ink)}.own{fill:var(--g)}
text{font-weight:700;text-anchor:middle}
.tick,.line{fill:none;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.tick{stroke:var(--tile-ink)}.line{stroke:var(--b)}
</style>

<script setup lang="ts">
import type { Choice } from '~/composables/home/useHome'

/** One of the four things to do on the home screen. Icon colours avoid red and green, which mean wrong and right (spec 09, 4b). */
defineProps<{ choice: Choice }>()
</script>
