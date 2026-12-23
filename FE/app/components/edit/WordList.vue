<template>
  <div class="elist">
    <h2>Từ trong bài ({{ rows.length }})</h2>
    <p v-if="!rows.length" class="ehint">Chưa có từ nào.</p>
    <ol class="ewords">
      <li
        v-for="r in rows"
        :key="r.word.id"
        :class="isEditing(r.word) ? 'eon' : 'ehov'"
        :tabindex="isEditing(r.word) ? undefined : 0"
        :title="isEditing(r.word) ? undefined : 'Bấm để sửa'"
        @click="isEditing(r.word) || startEdit(r.word)"
        @keydown.enter.self="startEdit(r.word)"
      >
        <template v-if="isEditing(r.word) && editing">
          <form class="eedit" @submit.prevent="saveEdit" @click.stop>
            <p class="ekana kana eclose" title="Bấm để đóng" @click="cancelEdit">{{ r.kana }}</p>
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
              <button class="btn ghost sm" type="button" @click="cancelEdit">Huỷ</button>            </div>
          </form>
        </template>
        <template v-else>
          <span class="ekana kana">{{ r.kana }}</span>
          <span class="emean"><span><b v-if="r.word.irregular" class="eirr" title="Cách đọc đặc biệt">⚠ </b>{{ r.word.meaning }}</span><small>{{ r.word.romaji }} · {{ r.group }}<template v-if="r.word.note"> · {{ r.word.note }}</template></small></span>
          <span class="eact">
            <button v-if="isAdmin" class="edel" type="button" title="Xoá" aria-label="Xoá" :disabled="busy" @click.stop="removeWord(r.word)"><AppIcon name="trash" /></button>
          </span>
        </template>
      </li>
    </ol>
  </div>
</template>

<script setup lang="ts">
/**
 * `counting`: also shows and edits the irregular reading and the note (spec 07, 7b).
 * A click (or Enter) on a row opens it for editing; "Xoá" removes the word (admins only).
 */
defineProps<{ counting?: boolean }>()
const { rows, editing, isEditing, groupOptions, startEdit, cancelEdit, saveEdit, removeWord, busy, isAdmin } = useEditWordList()
</script>
