<template>
  <div v-if="welcome" class="mask" @click.self="close">
    <div class="panel wpop" role="dialog" aria-modal="true" aria-labelledby="wtitle">
      <!-- The picture. Swap AuthArt for an <img> here to use a photo or drawing later. -->
      <div class="wimg">
        <AuthArt kind="gate" />
      </div>
      <div class="wmsg">
        <p id="wtitle" class="kana aj">ようこそ</p>
        <p class="wtext">{{ welcome.message }}</p>
        <BeltBadge :level="welcome.level" :role="welcome.role" text />
        <button v-autofocus class="btn" type="button" @click="close">Bắt đầu học</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { welcome, close } = useAuthWelcome()
</script>
