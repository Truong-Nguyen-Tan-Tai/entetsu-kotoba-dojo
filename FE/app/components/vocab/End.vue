<template>
  <QuizResultHead :wrong="wrong.length" :total="answered" :stamp="stamp">
    <h3>{{ title }}</h3>
    <p class="rsum">{{ ok }} trên {{ answered }} từ đúng</p>
    <p v-if="g.kind === 'test' && best" class="sub">Tốt nhất: {{ best.best }}%</p>
  </QuizResultHead>

  <div v-if="lesson" class="lesprog">
    <p><b>{{ lesson.name }}</b><span>{{ lesson.done }} trên {{ lesson.total }} nhóm</span></p>
    <div class="segs" aria-hidden="true"><i v-for="n in lesson.total" :key="n" :class="{ on: n <= lesson.done }" /></div>
  </div>

  <template v-if="wrong.length">
    <div class="lbl">Ôn lại {{ wrong.length }} từ này nhé</div>
    <div class="wl">
      <div v-for="w in wrong" :key="w" class="wi">
        <span class="k kana vwk"><JpText :markup="word(w).m" /></span>
        <div>
          <div class="l1">{{ word(w).vi }}</div>
          <div class="l2">{{ word(w).r }}</div>
        </div>
      </div>
    </div>
  </template>

  <div class="btns">
    <button v-if="next >= 0" id="lgo" v-autofocus class="btn bstack" @click="startLearn(next)">
      Học tiếp nhóm {{ next + 1 }}<small>{{ nextName }}</small>
    </button>
    <button v-if="wrong.length" class="btn" :class="{ ghost: next >= 0 }" @click="startLearn(null, wrong)">Ôn lại {{ wrong.length }} từ sai</button>
    <button v-if="g.kind === 'learn' && g.les !== null" class="btn ghost" @click="startLearn(g.les)">Học lại nhóm này</button>
    <button v-if="g.kind === 'test'" class="btn ghost" @click="startTest">Làm lại bài kiểm tra</button>
    <button v-if="g.kind === 'match'" class="btn ghost" @click="startMatch">Lượt ghép mới</button>
    <button class="btn ghost" @click="toMenu">Về menu</button>
  </div>
</template>

<script setup lang="ts">
import type { VocabRun } from '~/composables/vocab/useVocabGame'

const props = defineProps<{ g: VocabRun }>()
const { ok, answered, stamp, wrong, next, nextName, best, title, lesson, word, startLearn, startTest, startMatch, toMenu } = useVocabEnd(props)
</script>
