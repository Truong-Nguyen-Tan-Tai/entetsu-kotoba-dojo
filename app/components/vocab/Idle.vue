<script setup lang="ts">
import type { VocabMode } from '~/composables/useVocabGame'

const vg = useVocabGame()
const { ui, ids, groups, lessonNo } = vg
const minna = useMinna()
const progress = useProgress()

const MODES = computed<{ value: VocabMode, title: string, desc: string }[]>(() => [
  { value: 'learn', title: 'Học theo nhóm', desc: 'Giới thiệu từ mới rồi luyện chọn nghĩa, chọn từ, gõ romaji.' },
  { value: 'match', title: 'Ghép cặp', desc: 'Ghép từ với nghĩa, 5 cặp mỗi lượt, 20 từ.' },
  { value: 'test', title: 'Kiểm tra', desc: `Toàn bộ ${ids.value.length} từ, mỗi từ 1 lần, trộn 3 kiểu câu hỏi.` },
])
const weak = computed(() => ids.value.filter(progress.vocabWeak))
const doneCount = computed(() => groups.value.filter((_, i) => vg.groupDone(i)).length)
const next = computed(() => vg.nextGroup())
const last = computed(() => progress.data.vtests[lessonNo.value])
const lesson = computed({ get: () => lessonNo.value, set: vg.setLesson })
</script>

<template>
  <div class="vhead">
    <h2>Từ vựng Minna no Nihongo</h2>
    <label class="bsel">
      <span>Chọn bài</span>
      <select v-model.number="lesson" aria-label="Chọn bài">
        <option v-for="l in minna.lessons" :key="l.no" :value="l.no">Bài {{ l.no }} · {{ l.title }}</option>
      </select>
    </label>
  </div>
  <p class="sub">Bài {{ lessonNo }}: {{ ids.length }} từ và mẫu câu (giáo trình bản 2). Chữ Hán luôn có furigana.</p>
  <TimeNote>(ghép cặp gấp 3). Hết giờ thì câu đó tính là sai.</TimeNote>
  <div class="lbl">Cách học</div>
  <QuizModeCards v-model="ui.mode" :modes="MODES" cols="three" />

  <template v-if="ui.mode === 'learn'">
    <div class="btns" style="margin-top:16px">
      <button v-if="next >= 0" class="btn" @click="vg.startLearn(next)">{{ doneCount ? 'Học tiếp' : 'Bắt đầu học' }}: {{ groups[next] }}</button>
      <p v-else class="sub">Bạn đã học hết các nhóm. Hãy thử chế độ Kiểm tra.</p>
    </div>
    <div class="lgrid" style="margin-top:14px">
      <button
        v-for="(n, i) in groups" :key="i" class="les" :class="vg.groupDone(i) ? 'done' : next === i ? 'next' : ''"
        style="font-size:16px" @click="vg.startLearn(i)"
      >
        {{ i + 1 }}. {{ n }}<small>{{ vg.groupDone(i) ? 'Đã học' : next === i ? 'Nhóm tiếp theo' : vg.groupIds(i).length + ' từ' }}</small>
      </button>
    </div>
  </template>
  <div v-else-if="ui.mode === 'match'" class="btns">
    <button class="btn" @click="vg.startMatch">Bắt đầu ghép · 20 từ</button>
  </div>
  <template v-else>
    <div class="btns">
      <button class="btn" @click="vg.startTest">
        Bắt đầu kiểm tra · {{ ids.length }} từ{{ progress.data.tlim ? ` · ${progress.data.tlim} giây/câu` : '' }}
      </button>
    </div>
    <p v-if="last" class="sub" style="margin-top:8px">Lần gần nhất: <b>{{ last.ok }}/{{ last.n }}</b> · tốt nhất: <b>{{ last.best }}%</b></p>
  </template>

  <div v-if="weak.length" class="btns">
    <button class="btn ghost" @click="vg.startLearn(null, progress.sampleVocab(weak, 10))">Ôn {{ weak.length }} từ hay sai</button>
  </div>
</template>
