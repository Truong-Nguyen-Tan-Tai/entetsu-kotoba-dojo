<template>
  <Teleport to="body">
    <div v-if="k && item" class="mask" @click.self="close">
      <div class="panel">
        <div class="pbig kana">{{ k }}</div>
        <div class="pills">
          <span class="pill r">{{ item.r }}</span>
          <span class="pill">{{ otherName }} <span class="kana">{{ item.other }}</span></span>
        </div>
        <div class="tip"><b>Mẹo nhớ</b><span><JpMixed :text="item.m" /></span></div>
        <div v-for="t in tips" :key="t.c" class="tip warn">
          <b>Dễ nhầm: <span class="kana">{{ split(t.c) }}</span></b><span><JpMixed :text="t.t" /></span>
        </div>
        <div style="margin:0 0 6px">
          <GoalBar :count="count" big />
          <p class="sub" style="margin:4px 0 0">Tiến độ: {{ Math.min(count, GOAL) }}/{{ GOAL }} lần đúng</p>
        </div>
        <p class="sub" style="margin:4px 0 14px">{{ summary }}</p>
        <button v-autofocus class="btn" style="width:100%" @click="close">Đóng</button>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
/** Dialog with a character's mnemonic, look-alikes and progress. Escape (page handler) or a click outside closes it. */
const { k, item, otherName, tips, count, summary, split, close } = useKanaDetail()
</script>
