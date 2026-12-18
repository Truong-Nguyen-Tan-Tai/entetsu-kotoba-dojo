<template>
  <main class="page edit">
    <PageHead to="/admin" label="Soạn bài" />
    <h1 style="margin-top:14px">Nhập mẫu câu</h1>
    <p class="sub">Cấu trúc câu của từng bài, kèm câu ví dụ tự đặt. Người học xem ở thẻ "Mẫu câu" của màn Từ vựng khi bài đã xuất bản.</p>

    <div v-if="status === 'loading' || status === 'idle'" class="box ebox">Đang tải…</div>
    <div v-else-if="status === 'error'" class="box ebox">
      Không tải được dữ liệu. <button class="btn ghost sm" type="button" @click="retry">Thử lại</button>
    </div>
    <template v-else>
      <EditLessonBar patterns />
      <div v-if="lesson" class="ecols">
        <section class="box">
          <EditPatternForm />
        </section>
        <section class="box">
          <EditPatternList />
        </section>
      </div>
    </template>
  </main>
</template>

<script setup lang="ts">
const { status, lesson, retry } = useEditPatternsPage()
</script>
