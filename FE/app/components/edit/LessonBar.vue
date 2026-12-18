<template>
  <section class="box ebar">
    <div v-if="!counting" class="erow">
      <label class="fld esel">
        <span>Bài</span>
        <select v-model="lessonId">
          <option v-for="o in lessonOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
        </select>
      </label>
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
      <label class="fld esel">
        <span>Nhóm</span>
        <select v-model="groupId">
          <option v-for="o in groupOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
        </select>
      </label>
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
/** `counting`: the "Số đếm" topic is fixed, so no lesson picker (spec 07, 7b). `patterns`: no groups (7c). */
defineProps<{ counting?: boolean, patterns?: boolean }>()
const {
  lessonOptions, lessonId, groupOptions, groupId, draft, wordCount, nextNo, newLesson, newGroup, addingLesson, addingGroup,
  openLesson, closeLesson, openGroup, closeGroup, createLesson, createGroup, publish, busy, isAdmin,
} = useEditLessonBar()
</script>
