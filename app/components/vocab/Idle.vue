<template>
  <div class="vhead">
    <h2>Từ vựng Minna no Nihongo</h2>
    <label class="bsel">
      <span>Chọn bài</span>
      <select v-model.number="lesson" aria-label="Chọn bài">
        <option v-for="l in lessons" :key="l.value" :value="l.value">{{ l.label }}</option>
      </select>
    </label>
  </div>
  <p class="sub">Bài {{ lessonNo }}: {{ ids.length }} từ và mẫu câu (giáo trình bản 2). Chữ Hán luôn có furigana.</p>
  <TimeNote>(ghép cặp gấp 3). Hết giờ thì câu đó tính là sai.</TimeNote>
  <div class="lbl">Cách học</div>
  <QuizModeCards v-model="ui.mode" :modes="modes" cols="three" />

  <template v-if="ui.mode === 'learn'">
    <div class="btns" style="margin-top:16px">
      <button v-if="next >= 0" class="btn" @click="startLearn(next)">{{ doneCount ? 'Học tiếp' : 'Bắt đầu học' }}: {{ nextName }}</button>
      <p v-else class="sub">Bạn đã học hết các nhóm. Hãy thử chế độ Kiểm tra.</p>
    </div>
    <div class="lgrid" style="margin-top:14px">
      <button v-for="gr in groups" :key="gr.index" class="les" :class="gr.status" style="font-size:16px" @click="startLearn(gr.index)">
        {{ gr.index + 1 }}. {{ gr.name }}<small>{{ gr.note }}</small>
      </button>
    </div>
  </template>
  <div v-else-if="ui.mode === 'match'" class="btns">
    <button class="btn" @click="startMatch">Bắt đầu ghép · 20 từ</button>
  </div>
  <template v-else>
    <div class="btns">
      <button class="btn" @click="startTest">Bắt đầu kiểm tra · {{ ids.length }} từ{{ tlim ? ` · ${tlim} giây/câu` : '' }}</button>
    </div>
    <p v-if="last" class="sub" style="margin-top:8px">Lần gần nhất: <b>{{ last.ok }}/{{ last.n }}</b> · tốt nhất: <b>{{ last.best }}%</b></p>
  </template>

  <div v-if="weak.length" class="btns">
    <button class="btn ghost" @click="reviewWeak">Ôn {{ weak.length }} từ hay sai</button>
  </div>
</template>

<script setup lang="ts">
const {
  ui, modes, lessons, lesson, lessonNo, ids, weak, doneCount, next, nextName, last, tlim, groups,
  startLearn, startMatch, startTest, reviewWeak,
} = useVocabIdle()
</script>
