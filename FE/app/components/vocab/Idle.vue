<template>
  <div class="card">
    <p class="eyebrow">{{ eyebrow }}</p>
    <label class="bsel vsel">
      <span class="sr">Chọn bài</span>
      <select v-model.number="lesson" aria-label="Chọn bài">
        <option v-for="l in lessons" :key="l.value" :value="l.value">{{ l.label }}</option>
      </select>
    </label>
    <p v-if="topicNote" class="sub">{{ topicNote }}</p>
    <div class="vprog">
      <span>{{ groupProgress }}</span>
      <span class="ptrack"><i :style="{ width: groupWidth }" /></span>
    </div>
    <button class="btn vgo" :disabled="startDisabled" @click="start">
      <span>{{ startLabel }}</span><small>{{ startCount }} ›</small>
    </button>
    <p v-if="allDone" class="sub">Bạn đã học hết các nhóm. Làm bài kiểm tra cả bài để xem nhớ được bao nhiêu.</p>
    <button v-if="weak.length" class="btn2" @click="reviewWeak">Ôn lại {{ weak.length }} từ hay sai</button>
    <p class="vsum">
      <span>{{ summary }}</span>
      <button class="linkbtn" type="button" @click="openOptions">Tùy chọn</button>
    </p>
    <p v-if="last" class="sub">Kiểm tra lần gần nhất: <b>{{ last.ok }}/{{ last.n }}</b> · tốt nhất: <b>{{ last.best }}%</b></p>
  </div>

  <div v-if="groups.length" class="card">
    <h2 class="h2s">Các nhóm trong bài</h2>
    <ol class="steps2">
      <li v-for="gr in groups" :key="gr.index">
        <button class="step" :class="gr.status" @click="startLearn(gr.index)">
          <span class="dot" aria-hidden="true">{{ gr.status === 'done' ? '✓' : gr.index + 1 }}</span>
          <span class="sname">{{ gr.name }}<small>{{ gr.count }}</small></span>
          <span v-if="gr.tag" class="stag">{{ gr.tag }}</span>
        </button>
      </li>
    </ol>
  </div>

  <VocabOptions />
</template>

<script setup lang="ts">
const {
  eyebrow, lessons, lesson, topicNote, groupProgress, groupWidth, startLabel, startCount, start, startDisabled,
  allDone, weak, reviewWeak, summary, openOptions, last, groups, startLearn,
} = useVocabIdle()
</script>
