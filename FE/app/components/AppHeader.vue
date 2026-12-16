<template>
  <header>
    <div class="hd">
      <div class="brand">
        <SamuraiSeal />
        <span>Nihongo <span class="kana bj">にほんご どうじょう</span></span>
      </div>
      <div class="hr">
        <label class="tsel">
          <span>Thời gian mỗi câu</span>
          <select v-model.number="seconds">
            <option v-for="o in options" :key="o.value" :value="o.value">{{ o.label }}</option>
          </select>
        </label>
        <div class="stats">
          <KanaStats v-if="isKana" />
          <VocabStats v-else-if="section === 'vocab'" />
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
const { options, seconds } = useTimeLimit()
const { section, isKana } = useAppNav()
</script>
