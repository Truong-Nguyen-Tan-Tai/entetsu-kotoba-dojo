<template>
  <QuizResultHead :wrong="g.n - g.score" :total="g.n" :stamp="stamp">
    <h3>{{ grade }} · {{ pct }}%</h3>
    <div class="nums">
      <span class="c-ok"><b>{{ g.score }}</b> đúng</span>
      <span class="c-bad"><b>{{ g.n - g.score }}</b> sai</span>
      <span><b>{{ best }}%</b> tốt nhất</span>
      <span v-if="timedOut" class="c-gold"><b>{{ timedOut }}</b> hết giờ</span>
    </div>
    <p v-if="g.rec" class="sub">Kết quả tốt nhất từ trước tới giờ!</p>
  </QuizResultHead>

  <div class="ttbl">
    <table>
      <tbody>
        <template v-for="t in tables" :key="t.title">
          <tr><th colspan="3">{{ t.title }}</th></tr>
          <tr v-for="r in t.rows" :key="r.label">
            <td>{{ r.label }}</td>
            <td>{{ r.ok }}/{{ r.n }}</td>
            <td><span class="bar"><i :style="{ width: r.width }" /></span></td>
          </tr>
        </template>
      </tbody>
    </table>
  </div>

  <template v-if="wrongItems.length">
    <div class="lbl">Các chữ trả lời sai</div>
    <div class="wl">
      <div v-for="w in wrongItems" :key="w.k" class="wi">
        <span class="k kana">{{ w.k }}</span>
        <div>
          <div class="l1">
            Đáp án: <b class="c-bad">{{ w.reading }}</b>
            <span class="sub"> ({{ w.style }}{{ w.to ? ', hết giờ' : '' }})</span>
          </div>
          <div v-if="w.answer" class="typed">Bạn trả lời: {{ w.answer }}</div>
          <div class="l2"><JpMixed :text="w.tip" /></div>
        </div>
      </div>
    </div>
  </template>

  <div class="btns">
    <button v-if="wrong.length" class="btn" @click="relearn">Học lại {{ wrong.length }} chữ sai</button>
    <button class="btn" :class="{ ghost: wrong.length }" @click="retest">Làm lại bài kiểm tra</button>
    <button class="btn ghost" @click="toMenu">Về menu</button>
  </div>
</template>

<script setup lang="ts">
import type { TestGame } from '~/composables/kana/useKanaGame'

const props = defineProps<{ g: TestGame }>()
const { pct, stamp, grade, best, timedOut, wrong, tables, wrongItems, relearn, retest, toMenu } = useKanaTestResult(props)
</script>
