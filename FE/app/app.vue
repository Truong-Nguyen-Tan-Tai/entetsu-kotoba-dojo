<template>
  <NuxtRouteAnnouncer />
  <DojoDoor />
  <AuthWelcome />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup lang="ts">
useAppHead()
</script>
