<template>
  <form v-if="word" class="eform equiz" @submit.prevent="quiz.result ? next() : answer()">
    <h2>Hỏi nhanh <small>còn {{ left }} từ</small></h2>
    <p class="eq">{{ word.meaning }}</p>
    <label class="fld">
      <span>Gõ romaji của từ này</span>
      <input :key="word.id" v-model="quiz.answer" v-autofocus :readonly="!!quiz.result" autocomplete="off" autocapitalize="none" spellcheck="false">
    </label>
    <p v-if="quiz.result === 'ok'" class="c-ok eres">✓ Đúng: <span class="kana">{{ kana }}</span> ({{ word.romaji }})</p>
    <p v-else-if="quiz.result === 'bad'" class="c-bad eres">✗ Đáp án: <span class="kana">{{ kana }}</span> ({{ word.romaji }})</p>
    <div class="btns">
      <button class="btn" type="submit" :disabled="!quiz.result && !quiz.answer.trim()">{{ quiz.result ? 'Tiếp (Enter)' : 'Kiểm tra' }}</button>
      <button class="btn ghost sm" type="button" @click="stop">Bỏ qua, nhập tiếp</button>
    </div>
  </form>
</template>

<script setup lang="ts">
const { quiz, word, kana, left, answer, next, stop } = useEditQuiz()
</script>
