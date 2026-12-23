<template>
  <main class="page edit fit">
    <div class="etop">
      <PageHead to="/admin" label="Soạn bài" />
      <h1>Nhập từ mới</h1>
      <p class="sub">Gõ romaji, app đổi sang kana. Bài mới ở dạng nháp cho tới khi bạn bấm Xuất bản.</p>
    </div>

    <div v-if="status === 'loading' || status === 'idle'" class="box ebox">Đang tải…</div>
    <div v-else-if="status === 'error'" class="box ebox">
      Không tải được dữ liệu. <button class="btn ghost sm" type="button" @click="retry">Thử lại</button>
    </div>
    <template v-else>
      <EditLessonBar />
      <div v-if="lesson" class="ecols">
        <section class="box">
          <EditQuiz v-if="quizzing" />
          <EditWordForm v-else />
        </section>
        <section class="box">
          <EditWordList />
        </section>
      </div>
    </template>
  </main>
</template>

<script setup lang="ts">
const { status, lesson, quizzing, retry } = useEditWordsPage()
</script>
