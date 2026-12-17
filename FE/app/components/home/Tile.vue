<template>
  <NuxtLink v-if="tile.to" :to="tile.to" class="tile">
    <span class="art"><HomeArt :kind="tile.art" /></span>
    <h2>{{ tile.title }}</h2>
    <p>{{ tile.text }}</p>
  </NuxtLink>
  <div v-else class="tile soon" aria-disabled="true">
    <span class="art"><HomeArt :kind="tile.art" /></span>
    <span class="soontag">Sắp ra mắt</span>
    <h2>{{ tile.title }}</h2>
    <p>{{ tile.text }}</p>
  </div>
</template>

<script setup lang="ts">
import type { Tile } from '~/composables/home/useHome'

/** A big choice on the home and alphabet screens; without a link it is shown greyed out as "coming soon". */
defineProps<{ tile: Tile }>()
</script>
