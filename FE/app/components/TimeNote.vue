<template>
  <p class="tnote">
    <template v-if="seconds">
      Đang giới hạn <b>{{ seconds }} giây mỗi câu</b>{{ " " }}<slot :tlim="seconds" />
    </template>
    <template v-else>
      Không giới hạn thời gian. Bạn có thể bật trong <NuxtLink to="/settings">Cài đặt</NuxtLink>.
    </template>
  </p>
</template>

<script setup lang="ts">
/** Explains the current time limit; the slot describes how it applies to this section. */
const { seconds } = useTimeLimit()
</script>
