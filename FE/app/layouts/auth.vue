<template>
  <div class="authshell">
    <header class="appbar">
      <div class="hd">
        <span class="brand">
          <SamuraiSeal />
          <span>Nihongo <span class="kana bj">にほんご どうじょう</span></span>
        </span>
      </div>
    </header>
    <slot />
    <footer class="foot">
      <SamuraiSeal small />Nihongo Dojo · Tác giả: <b>Tài đẹp trai</b>
    </footer>
  </div>
</template>

<script setup lang="ts">
/** Sign-in and sign-up: the header without the menu (docs/spec/05-ui.md, layout `auth`). */
</script>
