<template>
  <header>
    <div class="hd">
      <div class="brand">
        <SamuraiSeal />
        <span>Nihongo <span class="kana bj"><ruby>日本語<rt>にほんご</rt></ruby><ruby>道場<rt>どうじょう</rt></ruby></span></span>
      </div>
      <div class="hr">
        <label class="tsel">
          <span>Thời gian mỗi câu</span>
          <select v-model.number="seconds">
            <option v-for="o in options" :key="o.value" :value="o.value">{{ o.label }}</option>
          </select>
        </label>
        <div class="stats">
          <KanaStats v-if="section === 'kana'" />
          <VocabStats v-else-if="section === 'vocab'" />
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
const { options, seconds } = useTimeLimit()
const { section } = useAppNav()
</script>
