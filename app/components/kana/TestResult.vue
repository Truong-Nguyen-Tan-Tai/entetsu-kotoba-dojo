<script setup lang="ts">
import type { TestGame, TestStyle } from '~/composables/useKanaGame'

const props = defineProps<{ g: TestGame }>()
const { startTest, learnCustom, testWrong, toMenu } = useKanaGame()
const kana = useKana()
const progress = useProgress()

const STYLE: Record<TestStyle, string> = { match: 'Ghép cặp', type: 'Điền âm', choose: 'Chọn đáp án' }
const keys = computed(() => Object.keys(props.g.res))
const pct = computed(() => Math.round(props.g.score / props.g.n * 100))
const grade = computed(() => (pct.value >= 95 ? 'Xuất sắc' : pct.value >= 80 ? 'Tốt' : pct.value >= 60 ? 'Khá' : 'Cần ôn thêm'))
const timedOut = computed(() => keys.value.filter(k => props.g.res[k]!.to).length)
const wrong = computed(() => testWrong(props.g))

function row(label: string, ks: string[]) {
  const ok = ks.filter(k => props.g.res[k]!.ok).length
  return { label, ok, n: ks.length }
}
const byStyle = computed(() => (Object.keys(STYLE) as TestStyle[]).map(s => row(STYLE[s], keys.value.filter(k => props.g.res[k]!.style === s))))
const bySet = computed(() => Object.entries(kana.setInfo).map(([s, [l]]) => row(l, keys.value.filter(k => kana.item(k).set === s))))
</script>

<template>
  <QuizResultHead :stamp="pct >= 80 ? 'goukaku' : 'ganbatte'">
    <h3>{{ grade }} · {{ pct }}%</h3>
    <div class="nums">
      <span class="c-ok"><b>{{ g.score }}</b> đúng</span>
      <span class="c-bad"><b>{{ g.n - g.score }}</b> sai</span>
      <span><b>{{ progress.data.test?.best }}%</b> tốt nhất</span>
      <span v-if="timedOut" class="c-gold"><b>{{ timedOut }}</b> hết giờ</span>
    </div>
    <p v-if="g.rec" class="sub">Kết quả tốt nhất từ trước tới giờ!</p>
  </QuizResultHead>

  <div class="ttbl">
    <table>
      <tbody>
        <template v-for="[title, rows] in ([['Theo kiểu câu hỏi', byStyle], ['Theo loại chữ', bySet]] as const)" :key="title">
          <tr><th colspan="3">{{ title }}</th></tr>
          <template v-for="r in rows" :key="r.label">
            <tr v-if="r.n">
              <td>{{ r.label }}</td>
              <td>{{ r.ok }}/{{ r.n }}</td>
              <td><span class="bar"><i :style="{ width: r.ok / r.n * 100 + '%' }" /></span></td>
            </tr>
          </template>
        </template>
      </tbody>
    </table>
  </div>

  <template v-if="wrong.length">
    <div class="lbl">Các chữ trả lời sai</div>
    <div class="wl">
      <div v-for="k in wrong" :key="k" class="wi">
        <span class="k kana">{{ k }}</span>
        <div>
          <div class="l1">
            Đáp án: {{ kana.item(k).r }}<template v-if="g.res[k]!.v"> · bạn trả lời <s>{{ g.res[k]!.v }}</s></template>
            <span class="sub"> ({{ STYLE[g.res[k]!.style] }}{{ g.res[k]!.to ? ', hết giờ' : '' }})</span>
          </div>
          <div class="l2 kana">{{ kana.item(k).m }}</div>
        </div>
      </div>
    </div>
  </template>

  <div class="btns">
    <button v-if="wrong.length" class="btn" @click="learnCustom(wrong)">Học lại {{ wrong.length }} chữ sai</button>
    <button class="btn" :class="{ ghost: wrong.length }" @click="startTest">Làm lại bài kiểm tra</button>
    <button class="btn ghost" @click="toMenu">Về menu</button>
  </div>
</template>
