<template>
  <div class="btns" style="margin-top:16px">
    <button v-if="next" class="btn" @click="learnById(next.id)">
      {{ doneCount ? 'Học tiếp' : 'Bắt đầu học' }}: <span class="kana">{{ preview(next) }}</span>
    </button>
    <p v-else class="sub">Bạn đã học hết các bài. Hãy chuyển sang Điền phát âm để kiểm tra.</p>
  </div>
  <p class="sub" style="margin-top:10px">
    Đã học {{ doneCount }}/{{ total }} bài. Nên học theo thứ tự; khi xong Bước 1 hãy thử chế độ Điền phát âm. Bạn vẫn có thể chọn bất kỳ bài nào bên dưới.
  </p>
  <template v-for="step in steps" :key="step.set">
    <div class="lsec">{{ step.title }}</div>
    <div class="lgrid">
      <button v-for="l in step.lessons" :key="l.id" class="les kana" :class="status(l)" @click="learnById(l.id)">
        {{ label(l) }}<small>{{ note(l) }}</small>
      </button>
    </div>
  </template>
</template>

<script setup lang="ts">
const { next, doneCount, total, steps, preview, label, status, note, learnById } = useKanaLessonList()
</script>
