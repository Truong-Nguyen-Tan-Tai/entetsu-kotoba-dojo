<script setup lang="ts">
// The base URL differs between GitHub Pages (/<repo>/) and other hosts.
useHead({ link: [{ rel: 'icon', type: 'image/svg+xml', href: useRuntimeConfig().app.baseURL + 'favicon.svg' }] })
</script>

<template>
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
