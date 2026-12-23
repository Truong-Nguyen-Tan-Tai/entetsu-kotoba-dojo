<template>
  <Teleport to="body">
    <div v-if="ui.opts" class="mask" @click.self="close">
      <div class="panel vopt" role="dialog" aria-modal="true" aria-labelledby="vopt-title">
        <div class="vopth">
          <h2 id="vopt-title">Tùy chọn học bài</h2>
          <button class="x" type="button" aria-label="Đóng" @click="close">×</button>
        </div>

        <section>
          <h3 class="h2s"><span class="num">1</span>Cách học</h3>
          <QuizModeCards v-model="ui.mode" :modes="modes" cols="three" />
        </section>

        <section :class="{ off: typesOff }">
          <h3 class="h2s"><span class="num">2</span>Dạng câu hỏi<small>{{ typesOff ? 'Ghép cặp không dùng' : onCount }}</small></h3>
          <div class="chips">
            <button
              v-for="t in types" :key="t.value" type="button" class="chipx" :class="{ on: t.on }"
              :aria-pressed="t.on" :disabled="t.locked || typesOff" @click="toggle(t.value)"
            >
              <span v-if="t.on" class="ck" aria-hidden="true">✓</span>{{ t.label }}
            </button>
            <button
              v-if="isTest" type="button" class="chipx" :class="{ on: ui.testMatch }"
              :aria-pressed="ui.testMatch" @click="toggleTestMatch"
            >
              <span v-if="ui.testMatch" class="ck" aria-hidden="true">✓</span>Ghép cặp
            </button>
          </div>
          <p class="sub">
            Luôn bật ít nhất một dạng. Từ không gõ được romaji (cụm từ, mẫu câu) sẽ hỏi dạng chọn.
            <template v-if="isTest">Mới học, chưa nhớ mặt chữ: chỉ để <b>Chọn từ</b>.</template>
          </p>
        </section>

        <button v-autofocus class="btn vgo" :disabled="startDisabled" @click="start">{{ startText }}</button>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
/** The "Tùy chọn học bài" dialog (spec 05, section 5). Escape (page handler) or a click outside closes it. */
const { ui, modes, types, onCount, typesOff, isTest, toggle, toggleTestMatch, close, startText, start, startDisabled } = useVocabOptions()
</script>
