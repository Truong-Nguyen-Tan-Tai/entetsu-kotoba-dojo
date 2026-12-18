<template>
  <form class="eform" novalidate @submit.prevent="save">
    <h2>{{ editing ? 'Sửa mẫu câu' : 'Thêm mẫu câu' }}</h2>
    <div class="fld">
      <span>Cấu trúc</span>
      <input
        :key="focusKey" v-model="form.structure" v-autofocus class="kinput" aria-label="Cấu trúc" placeholder="N1 ha N2 desu"
        autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="200"
      >
      <p class="kinout kana" :class="{ un: structureBad }" aria-live="polite">{{ structureKana || '…' }}</p>
      <small>Ký hiệu viết HOA giữ nguyên (<b>N1</b>, <b>V</b>, <b>A</b>, <b>Vte</b> ra Vて); còn lại gõ romaji: <b>ha</b> ra は, <b>wo</b> ra を, <b>~</b> ra 〜.</small>
    </div>
    <label class="fld">
      <span>Ý nghĩa, cách dùng</span>
      <textarea v-model="form.meaning" rows="3" maxlength="1000" placeholder="N1 là N2. Dùng để giới thiệu…" />
    </label>
    <label class="fld">
      <span>Ghi chú <em>(không bắt buộc)</em></span>
      <input v-model="form.note" maxlength="500">
    </label>

    <h3 class="ehsub">Câu ví dụ <small>tự đặt, không chép từ sách</small></h3>
    <div v-for="(e, i) in form.examples" :key="i" class="pexf">
      <EditKanaInput v-model="e.romaji" v-model:katakana="e.katakana" :label="`Ví dụ ${i + 1}`" placeholder="watashi ha gakusei desu" />
      <div class="pexrow">
        <input v-model="e.vi" maxlength="300" placeholder="Nghĩa: Tôi là sinh viên." :aria-label="`Nghĩa ví dụ ${i + 1}`">
        <button type="button" class="linkbtn" @click="removeExample(i)">Bỏ</button>
      </div>
    </div>
    <button v-if="canAddExample" type="button" class="btn ghost sm" style="justify-self:start" @click="addExample">+ Thêm ví dụ</button>

    <p v-if="error" class="ferr" role="alert">{{ error }}</p>
    <div class="btns">
      <button class="btn" type="submit" :disabled="busy || !ready">{{ busy ? 'Đang lưu…' : 'Lưu mẫu câu' }}</button>
      <button v-if="editing" class="btn ghost" type="button" @click="cancel">Huỷ sửa</button>
    </div>
    <p v-if="notice" class="eline"><span class="c-ok">✓ {{ notice }}</span></p>
  </form>
</template>

<script setup lang="ts">
/** Adds or edits a sentence pattern with its examples (spec 07, 7c). */
const {
  form, focusKey, structureKana, structureBad, editing, canAddExample, ready, busy, error, notice,
  save, cancel, addExample, removeExample,
} = useEditPatternForm()
</script>
