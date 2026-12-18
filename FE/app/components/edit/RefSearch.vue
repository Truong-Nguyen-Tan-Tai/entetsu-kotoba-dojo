<template>
  <div class="rsearch">
    <label class="fld">
      <span>Tìm theo nghĩa</span>
      <input v-model="q" type="search" maxlength="50" @keydown.enter.prevent placeholder="công ty, cong ty, kaisha…" autocomplete="off" spellcheck="false">
    </label>
    <p v-if="!loaded" class="ehint">Chưa có danh sách từ (chạy <code>npm run vocab:import</code> ở BE).</p>
    <p v-else-if="searched && !words.length" class="ehint">Không thấy trong danh sách. Gõ romaji ở ô dưới.</p>
    <ul v-else-if="words.length" class="rlist">
      <li v-for="w in words" :key="`${w.kana}|${w.meaning}`" class="rrow">
        <b class="kana">{{ w.kana }}</b>
        <span class="rmean">{{ w.meaning }}<small>{{ w.romaji }} · {{ w.topic }}</small></span>
        <span class="rlv">{{ w.level }}</span>
        <button type="button" class="btn ghost sm" @click="use(w)">Dùng</button>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
/** Search the owner's word list by Vietnamese meaning and fill the form (spec 07, 7a+). */
const { q, loaded, searched, words, use } = useEditRefSearch()
</script>
