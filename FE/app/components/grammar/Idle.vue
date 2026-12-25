<template>
  <div class="card gcard">
    <p class="eyebrow">Chia động từ</p>
    <h2 class="h2c">Nhìn thể ます, chọn hoặc gõ thể khác</h2>
    <p class="sub">{{ summary }}<template v-if="weak"> · <b class="c-bad">{{ weak }} câu hay sai</b></template></p>

    <h3 class="h2s">Thể cần luyện</h3>
    <div class="chips">
      <button
        v-for="f in forms" :key="f.value" type="button" class="chipx" :class="{ on: f.on }"
        :aria-pressed="f.on" :disabled="f.locked" @click="toggleForm(f.value)"
      >
        <span v-if="f.on" class="ck" aria-hidden="true">✓</span><span><JpMixed :text="f.label" /></span>
      </button>
    </div>

    <h3 class="h2s">Dạng câu hỏi</h3>
    <div class="chips">
      <button
        v-for="t in types" :key="t.value" type="button" class="chipx" :class="{ on: t.on }"
        :aria-pressed="t.on" :disabled="t.locked" @click="toggleType(t.value)"
      >
        <span v-if="t.on" class="ck" aria-hidden="true">✓</span>{{ t.label }}
      </button>
    </div>
    <p class="sub">Luôn bật ít nhất một thể và một dạng. Mới học: chỉ để <b>Chọn đáp án</b>.</p>

    <button class="btn vgo" :disabled="startDisabled" @click="start">
      <span>Luyện chia động từ</span><small>{{ startText }} ›</small>
    </button>
  </div>

  <div class="card gsoon" aria-disabled="true">
    <p class="eyebrow">Ghép câu <span class="soontag">Sắp ra mắt</span></p>
    <h2 class="h2c">Xếp thẻ thành câu, kiểu Duolingo</h2>
    <p class="sub">Đã có {{ sentenceCount }} câu ({{ lessonCount }} bài và các mẫu câu theo thể). Bài luyện làm ở đợt sau.</p>
  </div>
</template>

<script setup lang="ts">
const {
  forms, types, toggleForm, toggleType, summary, weak, startText, startDisabled, start, lessonCount, sentenceCount,
} = useGrammarIdle()
</script>
