<template>
  <h2>Luyện nhận mặt chữ</h2>
  <p class="sub">Mỗi lượt 20 chữ ngẫu nhiên, trộn chữ đơn, chữ ghép, âm đục và bán đục.</p>
  <TimeNote v-slot="{ tlim: t }">
    cho mọi chế độ. Điền phát âm: {{ t * 20 }} giây cho cả lượt 20 chữ. Ghép cặp: {{ t * 3 }} giây cho mỗi lượt 5 cặp. Hết giờ thì câu đó tính là sai.
  </TimeNote>
  <div class="lbl">Cách làm bài</div>
  <QuizModeCards v-model="ui.mode" :modes="modes" cols="four" />

  <KanaLessonList v-if="ui.mode === 'learn'" />

  <template v-else-if="ui.mode === 'test'">
    <div class="lbl">Phạm vi kiểm tra</div>
    <KanaSetPicker />
    <div class="note" style="margin-top:14px">
      <b>Cách kiểm tra:</b> mỗi chữ được hỏi đúng 1 lần, theo một trong 3 kiểu xen kẽ ngẫu nhiên: <b>ghép cặp</b> (5 cặp),
      <b>điền âm</b> (gõ romaji) và <b>chọn đáp án</b> (4 lựa chọn, cả chiều chữ → âm và âm → chữ). Bảng chữ bị khoá trong lúc làm bài.
      <template v-if="last">
        <br>Kết quả gần nhất: <b>{{ last.ok }}/{{ last.n }}</b> ({{ lastPct }}%) · tốt nhất: <b>{{ last.best }}%</b>
      </template>
    </div>
    <div class="btns">
      <button class="btn" :disabled="!size" @click="startTest">
        Bắt đầu kiểm tra · {{ size }} chữ{{ tlim ? ` · ${tlim} giây/câu` : '' }}
      </button>
    </div>
  </template>

  <template v-else>
    <div class="lbl">Loại chữ</div>
    <KanaSetPicker />
    <div class="btns">
      <button class="btn" :disabled="!size" @click="startRound">Bắt đầu · {{ Math.min(20, size) }} chữ</button>
      <button v-if="weak.length" class="btn ghost" @click="reviewWeak">Ôn {{ Math.min(20, weak.length) }} chữ hay sai</button>
    </div>
  </template>

  <div class="note">
    <b>Chữ hay sai được xử lý thế nào?</b> Mỗi lần sai, chữ đó bị tăng "độ khó"; mỗi lần đúng thì giảm dần. Chữ khó sẽ xuất hiện nhiều hơn ở các lượt sau,
    có gợi ý Hiragana khi điền (được 5 điểm thay vì 10), được đánh dấu đỏ trong bảng chữ, và sau mỗi lượt bạn sẽ thấy chữ mình đã nhầm sang để so sánh.
  </div>
</template>

<script setup lang="ts">
const { modes, ui, size, weak, last, lastPct, tlim, startRound, startTest, reviewWeak } = useKanaIdle()
</script>
