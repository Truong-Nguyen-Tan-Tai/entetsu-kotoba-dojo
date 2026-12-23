<template>
  <section class="box ebar">
    <div v-if="!counting" class="erow">
      <form v-if="renaming === 'lesson'" class="einline" @submit.prevent="saveRename">
        <label class="fld">
          <span>Tên bài mới</span>
          <input v-model="renameText" v-autofocus maxlength="100" @keydown.esc="closeRename">
        </label>
        <button class="btn sm" type="submit" :disabled="busy || !renameText.trim()">Lưu</button>
        <button class="btn ghost sm" type="button" @click="closeRename">Huỷ</button>
      </form>
      <template v-else>
        <label class="fld esel">
          <span>Bài</span>
          <select v-model="lessonId">
            <option v-for="o in lessonOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
          </select>
        </label>
        <button v-if="isAdmin && canRenameLesson" class="eren" type="button" title="Đổi tên bài" aria-label="Đổi tên bài" @click="openRename('lesson')"><AppIcon name="edit" /></button>
      </template>
      <button v-if="isAdmin && !addingLesson" class="btn ghost sm" type="button" @click="openLesson">+ Bài mới</button>
      <form v-else-if="isAdmin" class="einline" @submit.prevent="createLesson">
        <label class="fld">
          <span>Tên bài {{ nextNo }}</span>
          <input v-model="newLesson" v-autofocus maxlength="100" placeholder="Ví dụ: Thời gian">
        </label>
        <button class="btn sm" type="submit" :disabled="busy || !newLesson.trim()">Tạo</button>
        <button class="btn ghost sm" type="button" @click="closeLesson">Huỷ</button>
      </form>
    </div>

    <div v-if="lessonId !== null && !patterns" class="erow">
      <form v-if="renaming === 'group'" class="einline" @submit.prevent="saveRename">
        <label class="fld">
          <span>Tên nhóm mới</span>
          <input v-model="renameText" v-autofocus maxlength="100" @keydown.esc="closeRename">
        </label>
        <button class="btn sm" type="submit" :disabled="busy || !renameText.trim()">Lưu</button>
        <button class="btn ghost sm" type="button" @click="closeRename">Huỷ</button>
      </form>
      <template v-else>
        <label class="fld esel">
          <span>Nhóm</span>
          <select v-model="groupId">
            <option v-for="o in groupOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
          </select>
        </label>
        <button v-if="isAdmin && canRenameGroup && !counting" class="eren" type="button" title="Đổi tên nhóm" aria-label="Đổi tên nhóm" @click="openRename('group')"><AppIcon name="edit" /></button>
      </template>
      <button v-if="!addingGroup" class="btn ghost sm" type="button" @click="openGroup">+ Nhóm mới</button>
      <form v-else class="einline" @submit.prevent="createGroup">
        <label class="fld">
          <span>Tên nhóm</span>
          <input v-model="newGroup" v-autofocus maxlength="100" placeholder="Ví dụ: Giờ giấc">
        </label>
        <button class="btn sm" type="submit" :disabled="busy || !newGroup.trim()">Thêm</button>
        <button class="btn ghost sm" type="button" @click="closeGroup">Huỷ</button>
      </form>
    </div>

    <p v-if="lessonId !== null" class="estate">
      <span class="etag" :class="{ draft }">{{ draft ? 'Nháp: người học chưa thấy' : 'Đã xuất bản' }}</span>
      {{ wordCount }} từ
      <button v-if="draft && isAdmin" class="btn sm" type="button" :disabled="busy || !wordCount" @click="publish">Xuất bản</button>
    </p>
  </section>
</template>

<script setup lang="ts">
/**
 * `counting`: the "Số đếm" topic is fixed, so no lesson picker, and its groups keep their names
 * (the next meaning is suggested from them, spec 07, 7b). `patterns`: no groups (7c).
 * The pencil buttons rename the chosen lesson or group (admins only).
 */
defineProps<{ counting?: boolean, patterns?: boolean }>()
const {
  lessonOptions, lessonId, groupOptions, groupId, draft, wordCount, nextNo, newLesson, newGroup, addingLesson, addingGroup,
  openLesson, closeLesson, openGroup, closeGroup, createLesson, createGroup, publish, busy, isAdmin,
  renaming, renameText, canRenameLesson, canRenameGroup, openRename, closeRename, saveRename,
} = useEditLessonBar()
</script>
