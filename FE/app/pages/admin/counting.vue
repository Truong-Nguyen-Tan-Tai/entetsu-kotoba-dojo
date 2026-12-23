<template>
  <main class="page edit fit">
    <div class="etop">
      <PageHead to="/admin" label="Soạn bài" />
      <h1>Nhập số đếm</h1>
      <p class="sub">Thứ, ngày, tháng. Đánh dấu ⚠ các mục đọc đặc biệt (ついたち, よっか, しがつ…). Chủ đề ở dạng nháp cho tới khi bạn bấm Xuất bản.</p>
    </div>

    <div v-if="status === 'loading' || status === 'idle'" class="box ebox">Đang tải…</div>
    <div v-else-if="status === 'error'" class="box ebox">
      Không tải được dữ liệu. <button class="btn ghost sm" type="button" @click="retry">Thử lại</button>
    </div>
    <div v-else-if="!topic" class="box ebox">
      <p>Chưa có chủ đề "Số đếm".</p>
      <button v-if="isAdmin" class="btn sm" type="button" :disabled="busy" @click="create">Tạo chủ đề Số đếm (nhóm Thứ, Ngày, Tháng)</button>
      <p v-else class="ehint">Nhờ quản trị viên tạo chủ đề.</p>
      <p v-if="error" class="ferr" role="alert">{{ error }}</p>
    </div>
    <template v-else>
      <EditLessonBar counting />
      <div class="ecols">
        <section class="box">
          <EditQuiz v-if="quizzing" />
          <EditWordForm v-else counting />
        </section>
        <section class="box">
          <EditWordList counting />
        </section>
      </div>
    </template>
  </main>
</template>

<script setup lang="ts">
const { status, topic, quizzing, retry, create, busy, error, isAdmin } = useEditCountingPage()
</script>
