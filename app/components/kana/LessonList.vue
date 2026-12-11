<script setup lang="ts">
import type { KanaLesson, KanaSet } from '~/data/types'

const { learnById, nextLesson } = useKanaGame()
const kana = useKana()
const { data } = useProgress()

const next = computed(() => nextLesson())
const doneCount = computed(() => kana.lessons.filter(l => data.done[l.id]).length)
const preview = (l: KanaLesson) => l.chars.slice(0, 5).join(' ') + (l.chars.length > 5 ? ' …' : '')
/** Long yōon lessons show one character per base. */
const label = (l: KanaLesson) => (l.chars.length > 5 ? l.chars.filter((_, i) => i % 3 === 0).join(' ') + ' …' : l.chars.join(' '))
const ofSet = (s: KanaSet) => kana.lessons.filter(l => l.set === s)
</script>

<template>
  <div class="btns" style="margin-top:16px">
    <button v-if="next" class="btn" @click="learnById(next.id)">
      {{ doneCount ? 'Học tiếp' : 'Bắt đầu học' }}: <span class="kana">{{ preview(next) }}</span>
    </button>
    <p v-else class="sub">Bạn đã học hết các bài. Hãy chuyển sang Điền phát âm để kiểm tra.</p>
  </div>
  <p class="sub" style="margin-top:10px">
    Đã học {{ doneCount }}/{{ kana.lessons.length }} bài. Nên học theo thứ tự; khi xong Bước 1 hãy thử chế độ Điền phát âm. Bạn vẫn có thể chọn bất kỳ bài nào bên dưới.
  </p>
  <template v-for="(step, s) in kana.setSteps" :key="s">
    <div class="lsec">{{ step }}</div>
    <div class="lgrid">
      <button
        v-for="l in ofSet(s)" :key="l.id" class="les kana"
        :class="data.done[l.id] ? 'done' : next === l ? 'next' : ''" @click="learnById(l.id)"
      >
        {{ label(l) }}<small>{{ data.done[l.id] ? 'Đã học' : next === l ? 'Bài tiếp theo' : l.chars.length + ' chữ' }}</small>
      </button>
    </div>
  </template>
</template>
