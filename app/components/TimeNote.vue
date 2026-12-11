<script setup lang="ts">
/** Explains the current time limit; the slot describes how it applies to this section. */
const { data } = useProgress()
</script>

<template>
  <p class="tnote">
    <template v-if="data.tlim">
      Đang giới hạn <b>{{ data.tlim }} giây mỗi câu</b>{{ " " }}<slot :tlim="data.tlim" />
    </template>
    <template v-else>
      Không giới hạn thời gian. Bạn có thể bật ở ô <b>Thời gian mỗi câu</b> trên header.
    </template>
  </p>
</template>
