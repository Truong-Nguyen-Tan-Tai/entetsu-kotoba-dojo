<template>
  <div class="kin">
    <div class="kinrow">
      <input
        :key="focusKey" v-model="romaji" v-autofocus="autofocus" class="kinput" :aria-label="label" :placeholder="placeholder"
        autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="100"
      >
      <button type="button" class="kinsw" :class="{ on: katakana }" :aria-pressed="!!katakana" title="Đổi Hiragana / Katakana" @click="toggle">
        {{ katakana ? 'カナ' : 'かな' }}
      </button>
    </div>
    <p class="kinout kana" :class="{ un: unfinished }" aria-live="polite">{{ kana || '…' }}</p>
    <p v-if="listed" class="klisted"><span class="c-ok">✓ Có trong danh sách:</span> {{ listed }}</p>
  </div>
</template>

<script setup lang="ts">
/**
 * Romaji in, kana out (docs/spec/07-content-editor.md, "Ô nhập romaji"): lower case gives
 * hiragana, UPPER CASE katakana, `-` gives ー; the switch turns everything into katakana.
 * Kana typed or filled in stays as it is. A new `focusKey` mounts the input again, which
 * focuses it (after each save). With `check`, says when the kana is on the word list (7a+).
 */
const props = defineProps<{ label: string, placeholder?: string, autofocus?: boolean, focusKey?: number, check?: boolean }>()
const romaji = defineModel<string>()
const katakana = defineModel<boolean>('katakana')
const { kana, unfinished, listed, toggle } = useEditKanaInput(romaji, katakana, props)
</script>
