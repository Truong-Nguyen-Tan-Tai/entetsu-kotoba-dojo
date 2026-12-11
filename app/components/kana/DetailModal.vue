<script setup lang="ts">
/** Dialog with a character's mnemonic, look-alikes and progress. Escape or a click outside closes it. */
const { ui } = useKanaGame()
const kana = useKana()
const progress = useProgress()

const k = computed(() => ui.detail)
const tips = computed(() => (k.value ? kana.groups.filter(g => g.c.includes(k.value!)) : []))
const close = () => { ui.detail = null }
</script>

<template>
  <Teleport to="body">
    <div v-if="k" class="mask" @click.self="close" @keydown.esc="close">
      <div class="panel">
        <div class="pbig kana">{{ k }}</div>
        <div class="pills">
          <span class="pill r">{{ kana.item(k).r }}</span>
          <span class="pill">Hiragana <span class="kana">{{ kana.item(k).h }}</span></span>
        </div>
        <div class="tip"><b>Mẹo nhớ</b><span class="kana">{{ kana.item(k).m }}</span></div>
        <div v-for="t in tips" :key="t.c" class="tip warn">
          <b>Dễ nhầm: <span class="kana">{{ t.c.split('').join(' / ') }}</span></b><span class="kana">{{ t.t }}</span>
        </div>
        <div style="margin:0 0 6px">
          <GoalBar :count="progress.kanaCount(k)" big />
          <p class="sub" style="margin:4px 0 0">Tiến độ: {{ Math.min(progress.kanaCount(k), GOAL) }}/{{ GOAL }} lần đúng</p>
        </div>
        <p class="sub" style="margin:4px 0 14px">
          <template v-if="progress.kanaStat(k).c + progress.kanaStat(k).w">
            Đúng {{ progress.kanaStat(k).c }} lần · sai {{ progress.kanaStat(k).w }} lần{{ progress.kanaWeak(k) ? ' · đang trong nhóm hay sai' : '' }}
          </template>
          <template v-else>Chưa luyện chữ này.</template>
        </p>
        <button v-autofocus class="btn" style="width:100%" @click="close">Đóng</button>
      </div>
    </div>
  </Teleport>
</template>
