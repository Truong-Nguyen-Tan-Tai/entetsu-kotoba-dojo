<template>
  <span class="seal" :class="{ sm: small }">
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#e8452c" />
      <path d="M15 6c2 9 8 15 17 16 9-1 15-7 17-16-1 11-8 19-17 20-9-1-16-9-17-20z" fill="#f5c04a" />
      <path d="M13 35c0-11 8.5-18 19-18s19 7 19 18z" fill="#1b2148" />
      <circle cx="32" cy="27" r="3" fill="#f5c04a" />
      <path d="M8 35h48l-6 8H14z" fill="#2f3a8f" />
      <path d="M20 43h24v3c0 6.6-5.4 10.5-12 10.5S20 52.6 20 46z" fill="#ffd9b8" />
      <path d="M24.5 45.5l5.5 1.8M39.5 45.5l-5.5 1.8" stroke="#1b2148" stroke-width="2.6" stroke-linecap="round" />
      <path d="M26 52.5c3.2-2 8.8-2 12 0" fill="none" stroke="#1b2148" stroke-width="2.6" stroke-linecap="round" />
    </svg>
  </span>
</template>

<script setup lang="ts">
defineProps<{ small?: boolean }>()
</script>
