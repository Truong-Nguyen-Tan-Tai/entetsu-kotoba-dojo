<template>
  <form class="eform" novalidate @submit.prevent="submit">
    <h2>Thêm từ</h2>
    <p v-if="noGroup" class="ehint">Bài này chưa có nhóm: bấm "+ Nhóm mới" ở trên trước.</p>
    <EditRefSearch />
    <div class="fld">
      <span>Romaji</span>
      <EditKanaInput v-model="form.romaji" v-model:katakana="form.katakana" label="Romaji" placeholder="kaisha, KO-HI-…" autofocus check :focus-key="focusKey" />
      <small>Chữ thường ra hiragana, CHỮ HOA ra katakana, <b>-</b> ra ー, <b>n'</b> ra ん đứng riêng, <b>ha</b> ra は.</small>
    </div>
    <p v-if="duplicate" class="ewarn">⚠ {{ duplicate }}</p>
    <label class="fld">
      <span>Nghĩa tiếng Việt</span>
      <input :key="meaningFocus" v-model="form.meaning" v-autofocus="meaningFocus > 0" maxlength="200" placeholder="công ty">
    </label>
    <p v-if="error" class="ferr" role="alert">{{ error }}</p>
    <button class="btn" type="submit" :disabled="busy || !ready">{{ busy ? 'Đang lưu…' : 'Lưu từ (Enter)' }}</button>
    <p class="eline">
      <span v-if="notice" class="c-ok">✓ {{ notice }}</span>
      <label class="chk"><input v-model="quizOn" type="checkbox">Hỏi lại sau mỗi {{ quizEvery }} từ<template v-if="quizOn"> (còn {{ untilQuiz }})</template></label>
    </p>
  </form>
</template>

<script setup lang="ts">
const { form, focusKey, meaningFocus, noGroup, ready, duplicate, busy, error, notice, quizOn, quizEvery, untilQuiz, submit } = useEditWordForm()
</script>
