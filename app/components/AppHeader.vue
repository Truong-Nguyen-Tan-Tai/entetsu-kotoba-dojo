<script setup lang="ts">
const route = useRoute()
const { data } = useProgress()
const LIMITS = [0, 3, 5, 10, 15, 20]
const tlim = computed({
  get: () => data.tlim || 0,
  set: v => { data.tlim = v },
})
</script>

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
          <select v-model.number="tlim">
            <option v-for="s in LIMITS" :key="s" :value="s">{{ s ? `${s} giây` : 'Không giới hạn' }}</option>
          </select>
        </label>
        <div class="stats">
          <KanaStats v-if="route.meta.section === 'kana'" />
          <VocabStats v-else-if="route.meta.section === 'vocab'" />
        </div>
      </div>
    </div>
  </header>
</template>
