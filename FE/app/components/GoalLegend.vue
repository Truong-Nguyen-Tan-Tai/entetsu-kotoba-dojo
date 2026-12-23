<template>
  <p v-if="compact" class="pleg">
    <span v-if="!bars"><span class="wc demo">3</span>số lần sai</span>
    <span><b class="t-r" />1–19</span><span><b class="t-y" />20–39</span><span><b class="t-b" />40–49</span><span><b class="t-g" />đủ 50 lần đúng</span>
  </p>
  <template v-else>
    <p class="pleg"><span><span class="wc demo">3</span>Số ở góc trái: số lần trả lời sai</span></p>
    <p class="pleg">
      Thanh dưới mỗi chữ = số lần trả lời đúng:
      <span><b class="t-r" />1–19</span><span><b class="t-y" />20–39</span><span><b class="t-b" />40–49</span><span><b class="t-g" />đủ 50</span>
    </p>
  </template>
</template>

<script setup lang="ts">
/** Legend for the wrong-count badge and the GOAL bar colours; `bars` leaves out the badge (the word list shows "Sai N" instead). */
defineProps<{ compact?: boolean, bars?: boolean }>()
</script>
