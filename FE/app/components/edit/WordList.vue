<template>
  <div class="elist">
    <h2>Từ trong bài ({{ rows.length }})</h2>
    <p v-if="!rows.length" class="ehint">Chưa có từ nào.</p>
    <ol class="ewords">
      <li v-for="r in rows" :key="r.word.id" :class="{ off: !r.word.isActive }">
        <template v-if="isEditing(r.word) && editing">
          <form class="eedit" @submit.prevent="saveEdit">
            <p class="ekana kana">{{ r.kana }}</p>
            <div v-if="!r.kanji" class="fld">
              <span>Kana mới <em>(để trống nếu giữ nguyên)</em></span>
              <EditKanaInput v-model="editing.romaji" v-model:katakana="editing.katakana" label="Romaji mới" placeholder="romaji" check />
            </div>
            <p v-else class="ehint">Từ có kanji: chỉ sửa được nghĩa và nhóm.</p>
            <label class="fld"><span>Nghĩa</span><input v-model="editing.meaning" v-autofocus="r.kanji" maxlength="200"></label>
            <template v-if="counting">
              <label class="chk"><input v-model="editing.irregular" type="checkbox">Cách đọc đặc biệt ⚠</label>
              <label class="fld"><span>Ghi chú</span><input v-model="editing.note" maxlength="200"></label>
            </template>
            <label class="fld esel">
              <span>Nhóm</span>
              <select v-model="editing.groupId">
                <option v-for="o in groupOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
              </select>
            </label>
            <div class="btns">
              <button class="btn sm" type="submit" :disabled="busy || !editing.meaning.trim()">Lưu</button>
              <button class="btn ghost sm" type="button" @click="cancelEdit">Huỷ</button>
            </div>
          </form>
        </template>
        <template v-else>
          <span class="ekana kana">{{ r.kana }}</span>
          <span class="emean"><span><b v-if="r.word.irregular" class="eirr" title="Cách đọc đặc biệt">⚠ </b>{{ r.word.meaning }}</span><small>{{ r.word.romaji }} · {{ r.group }}<template v-if="r.word.note"> · {{ r.word.note }}</template></small></span>
          <span class="eact">
            <button class="linkbtn" type="button" @click="startEdit(r.word)">Sửa</button>
            <button v-if="isAdmin" class="linkbtn" type="button" :disabled="busy" @click="toggleActive(r.word)">{{ r.word.isActive ? 'Ẩn' : 'Hiện lại' }}</button>
          </span>
        </template>
      </li>
    </ol>
  </div>
</template>

<script setup lang="ts">
/** `counting`: also shows and edits the irregular reading and the note (spec 07, 7b). */
defineProps<{ counting?: boolean }>()
const { rows, editing, isEditing, groupOptions, startEdit, cancelEdit, saveEdit, toggleActive, busy, isAdmin } = useEditWordList()
</script>
