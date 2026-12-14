<template>
  <span class="chip c-pri">Điểm lượt <b>{{ score }}</b></span>
  <span class="chip">Kỷ lục <b>{{ best }}</b></span>
  <span class="chip c-bad">Chữ hay sai <b>{{ weakCount }}</b></span>
</template>

<script setup lang="ts">
const { score, best, weakCount } = useKanaStats()
</script>
