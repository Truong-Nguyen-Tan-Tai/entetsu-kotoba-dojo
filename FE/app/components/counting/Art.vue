<template>
  <svg viewBox="0 0 120 80" aria-hidden="true">
    <template v-if="kind === 'text'">
      <rect class="w s" x="18" y="16" width="84" height="48" rx="12" />
      <text class="p" x="60" y="49" :font-size="label && label.length > 4 ? 21 : 27">{{ label }}</text>
    </template>
    <template v-else-if="kind === 'calendar' || kind === 'span'">
      <rect class="w s" x="33" y="10" width="54" :height="kind === 'span' ? 46 : 58" rx="8" />
      <path class="p" d="M33 26v-8a8 8 0 0 1 8-8h38a8 8 0 0 1 8 8v8z" /><path class="s" d="M46 5v9M74 5v9" />
      <text class="k" x="60" :y="kind === 'span' ? 48 : 55" :font-size="kind === 'span' ? 16 : 22">{{ label }}</text>
      <path v-if="kind === 'span'" class="g" d="M32 68h56M39 62l-7 6 7 6M81 62l7 6-7 6" />
    </template>
    <template v-else-if="kind === 'clock' || kind === 'minute'">
      <circle class="w s" cx="60" cy="40" r="31" />
      <path v-if="kind === 'minute'" class="y" d="M60 40V14a26 26 0 0 1 26 26z" />
      <path class="s" d="M60 13v4M87 40h-4M60 67v-4M33 40h4" />
      <path class="d" :d="kind === 'minute' ? 'M60 40V19M60 40h21' : 'M60 40V20M60 40l13 8'" /><circle class="k" cx="60" cy="40" r="3.5" />
    </template>
    <template v-else-if="kind === 'hourglass'">
      <path class="w s" d="M42 12h36c0 16-14 20-14 28s14 12 14 28H42c0-16 14-20 14-28S42 28 42 12z" />
      <path class="y" d="M49 24h22c-3 6-9 9-11 14-2-5-8-8-11-14zM46 65c1-8 9-11 14-15 5 4 13 7 14 15z" /><path class="s" d="M37 11h46M37 69h46" />
    </template>
    <template v-else-if="kind === 'things'">
      <path class="y s" d="M36 28c-6-6-20-4-20 12 0 14 9 24 15 24 3 0 3-1 5-1s2 1 5 1c6 0 15-10 15-24 0-16-14-18-20-12zM36 28c0-6 2-10 6-13" />
      <circle class="b s" cx="86" cy="26" r="11" /><circle class="w s" cx="86" cy="23" r="3" /><path class="s" d="M86 37v28M86 56h8M86 64h8" />
    </template>
    <template v-else-if="kind === 'people'">
      <path class="l s" d="M14 66c0-14 6-21 15-21s15 7 15 21z" /><circle class="w s" cx="29" cy="33" r="10" />
      <path class="l s" d="M76 66c0-14 6-21 15-21s15 7 15 21z" /><circle class="w s" cx="91" cy="33" r="10" />
      <path class="b s" d="M42 68c0-18 7-27 18-27s18 9 18 27z" /><circle class="w s" cx="60" cy="25" r="13" />
    </template>
    <template v-else-if="kind === 'order'">
      <path class="b s" d="M12 68V46h32v22z" /><path class="y s" d="M44 68V26h32v42z" /><path class="l s" d="M76 68V54h32v14z" />
      <text class="k" x="60" y="52" font-size="20">1</text><text class="k" x="28" y="64" font-size="15">2</text><text class="k" x="92" y="66" font-size="12">3</text>
    </template>
    <template v-else-if="kind === 'flat'">
      <rect class="b s" x="24" y="20" width="36" height="46" rx="3" transform="rotate(-10 42 43)" /><rect class="w s" x="34" y="17" width="36" height="48" rx="3" />
      <path class="s" d="M42 29h20M42 38h20M42 47h12" />
      <path class="y s" d="M80 28h22v26H80z" stroke-dasharray="3 3" /><circle class="w" cx="91" cy="41" r="6" />
    </template>
    <template v-else-if="kind === 'machine'">
      <rect class="w s" x="10" y="14" width="44" height="32" rx="5" /><rect class="b" x="16" y="20" width="32" height="20" rx="2" /><path class="s" d="M32 46v9M21 56h22" />
      <path class="y s" d="M60 60V48l7-3 6-11h20l8 11 9 3v12z" /><path class="w s" d="M72 45l4-7h15l5 7z" />
      <circle class="k" cx="73" cy="61" r="7" /><circle class="k" cx="98" cy="61" r="7" /><circle class="w" cx="73" cy="61" r="3" /><circle class="w" cx="98" cy="61" r="3" />
    </template>
    <template v-else-if="kind === 'age'">
      <path class="w s" d="M30 68V48a6 6 0 0 1 6-6h48a6 6 0 0 1 6 6v20z" /><path class="l s" d="M30 54v-6a6 6 0 0 1 6-6h48a6 6 0 0 1 6 6v6c-5 6-10 6-15 0-5 6-10 6-15 0-5 6-10 6-15 0-5 6-10 6-15 0z" />
      <path class="s" d="M22 68h76M46 42V28M60 42V28M74 42V28" /><path class="y" d="M46 13c5 6 5 11 0 12-5-1-5-6 0-12zM60 13c5 6 5 11 0 12-5-1-5-6 0-12zM74 13c5 6 5 11 0 12-5-1-5-6 0-12z" />
    </template>
    <template v-else-if="kind === 'book'">
      <path class="w s" d="M60 24c-10-8-26-9-42-6v44c16-3 32-2 42 6 10-8 26-9 42-6V18c-16-3-32-2-42 6zM60 24v44" />
      <path class="s" d="M28 30c8-1 16 0 23 3M28 41c8-1 16 0 23 3M92 30c-8-1-16 0-23 3M92 41c-8-1-16 0-23 3" />
    </template>
    <template v-else-if="kind === 'clothes'">
      <path class="b s" d="M24 14 10 26l6 11 6-4v33h32V33l6 4 6-11-14-12-8 1a7 7 0 0 1-12 0z" />
      <path class="l s" d="M80 12v8l-5 15-13 31h48L97 35l-5-15v-8l-6 7zM75 35h22" />
    </template>
    <template v-else-if="kind === 'floors'">
      <path class="w s" d="M22 68V14h40v54z" /><path class="b" d="M29 21h9v7h-9zM46 21h9v7h-9zM29 34h9v7h-9zM46 34h9v7h-9zM29 47h9v7h-9zM46 47h9v7h-9z" /><path class="s" d="M14 68h54" />
      <path class="g" d="M104 32a16 16 0 1 0 2 14M106 22l-1 11-11-1" /><text class="k" x="91" y="47" font-size="15">2</text>
    </template>
    <template v-else-if="kind === 'small'">
      <path class="b s" d="m14 48 22-22 16 12-22 24z" /><path class="w s" d="m14 48 8-8 16 13-8 9z" />
      <rect class="w s" x="68" y="26" width="34" height="34" rx="7" /><circle class="k" cx="77" cy="35" r="3" /><circle class="k" cx="85" cy="43" r="3" /><circle class="k" cx="93" cy="51" r="3" />
    </template>
    <template v-else-if="kind === 'shoes'">
      <path class="b s" d="M20 10h20v28l14 12c6 6 0 16-9 14L26 56c-5-2-6-6-6-10zM20 19h20" />
      <path class="y s" d="M64 34h13l5 8 18 7c7 3 8 8 8 15H64zM64 57h44" /><path class="s" d="m84 43-4 5M91 46l-4 5" />
    </template>
    <template v-else-if="kind === 'house'">
      <path class="w s" d="M32 38v30h56V38" /><path class="l s" d="M22 40 60 10l38 30z" /><path class="b s" d="M53 68V50h14v18z" /><path class="y s" d="M39 48h8v8h-8zM73 48h8v8h-8z" />
    </template>
    <template v-else-if="kind === 'long'">
      <path class="y s" d="m18 54 34-38 12 11-34 38-15 4z" /><path class="k" d="m16 62-1 7 7-2z" /><path class="s" d="m46 23 12 11" />
      <path class="b s" d="M84 10h12v16c0 6 7 8 7 16v22a5 5 0 0 1-5 5H82a5 5 0 0 1-5-5V42c0-8 7-10 7-16zM84 17h12" /><path class="w" d="M78.5 46h23v13h-23z" />
    </template>
    <template v-else-if="kind === 'drink'">
      <path class="b s" d="M18 20h32l-4 48H22z" /><path class="w" d="M20 22h28l-1 10H21z" /><path class="s" d="m38 30 7-22" />
      <path class="w s" d="M62 40h34v14a14 14 0 0 1-14 14h-6a14 14 0 0 1-14-14zM96 44h4a7 7 0 0 1 0 14h-5" /><path class="s" d="M73 32c-4-5 4-8 0-14M85 32c-4-5 4-8 0-14" />
    </template>
    <template v-else-if="kind === 'animal'">
      <path class="y s" d="M14 66c-3-10 0-20 4-24l-2-20 11 7c5-1 9-1 14 0l11-7-2 20c4 4 7 14 4 24z" /><circle class="k" cx="27" cy="42" r="2.5" /><circle class="k" cx="41" cy="42" r="2.5" /><path class="s" d="M34 48v3M29 54c2 2 4 1 5-3 1 4 3 5 5 3" />
      <path class="b s" d="M66 46c9-13 24-13 32-2l11-8v20l-11-8c-8 11-23 11-32-2z" /><circle class="k" cx="76" cy="43" r="2.5" />
    </template>
    <template v-else>
      <rect class="w s" x="26" y="18" width="68" height="44" rx="10" /><circle class="p" cx="44" cy="40" r="4" /><circle class="p" cx="60" cy="40" r="4" /><circle class="p" cx="76" cy="40" r="4" />
    </template>
  </svg>
</template>

<style scoped>
svg{display:block;width:100%;height:auto}
.s,.d,.g{stroke:var(--art-line);stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}
path.s:not(.w):not(.b):not(.y):not(.l),.d,.g{fill:none}
.g{stroke:var(--goldart);stroke-width:3.5}.d{stroke-width:3.5}
.w{fill:var(--art-paper)}.b{fill:var(--art-blue)}.y{fill:var(--art-yellow)}.l{fill:var(--art-lilac)}.p{fill:var(--pri)}.k{fill:var(--art-line)}
text{font-weight:700;text-anchor:middle}
</style>

<script setup lang="ts">
import type { CountingArt } from '~/utils/countingGroups'

/** Our own drawings for the groups of "Số đếm" (none is taken from the textbook). `label` is the text on a card or a calendar. */
defineProps<{ kind: CountingArt, label?: string }>()
</script>
