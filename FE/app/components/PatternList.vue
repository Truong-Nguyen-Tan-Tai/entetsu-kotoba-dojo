<template>
  <ol class="pats">
    <li v-for="p in patterns" :key="p.id" class="pat">
      <p class="pstruct kana">{{ p.structure }}</p>
      <p class="pmean">{{ p.meaning }}</p>
      <p v-if="p.note" class="pnote">{{ p.note }}</p>
      <ul v-if="p.examples.length" class="pexs">
        <li v-for="(e, i) in p.examples" :key="i" class="pex">
          <span class="kana">{{ e.jp }}</span>
          <small>{{ e.romaji }}</small>
          <span class="pvi">{{ e.vi }}</span>
        </li>
      </ul>
    </li>
  </ol>
</template>

<script setup lang="ts">
/** Sentence patterns with their examples, read only (spec 07, 7c): the vocab "Mẫu câu" tab. */
import type { ApiPattern } from '~/data/types'

defineProps<{ patterns: ApiPattern[] }>()
</script>
