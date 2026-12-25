<template>
  <div class="pin">
    <div class="fb">
      <strong>{{ title }}</strong>
      <slot />
    </div>
    <div v-if="next" class="btns">
      <button id="lgo" v-autofocus class="btn" @click="$emit('next')">{{ next }}</button>
    </div>
  </div>
</template>

<script setup lang="ts">
/** Red box shown after a wrong or timed-out answer, with an optional continue button. */
defineProps<{ title: string, next?: string }>()
defineEmits<{ next: [] }>()
</script>
