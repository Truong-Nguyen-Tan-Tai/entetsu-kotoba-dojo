<template>
  <div class="elist">
    <h2>Mẫu câu trong bài ({{ patterns.length }})</h2>
    <p v-if="!patterns.length" class="ehint">Chưa có mẫu câu nào.</p>
    <ol class="pats">
      <li v-for="p in patterns" :key="p.id" class="pat" :class="{ off: !p.isActive }">
        <p class="pstruct kana">{{ p.structure }}</p>
        <p class="pmean">{{ p.meaning }}</p>
        <p v-if="p.note" class="pnote">{{ p.note }}</p>
        <ul v-if="p.examples.length" class="pexs">
          <li v-for="(e, i) in p.examples" :key="i" class="pex">
            <span class="kana">{{ e.jp }}</span>
            <small>{{ e.romaji }}</small>
            <span class="pvi">{{ e.vi }}</span>
          </li>
        </ul>
        <p class="eact">
          <button class="linkbtn" type="button" @click="edit(p)">Sửa</button>
          <button v-if="isAdmin" class="linkbtn" type="button" :disabled="busy" @click="toggleActive(p)">{{ p.isActive ? 'Ẩn' : 'Hiện lại' }}</button>
        </p>
      </li>
    </ol>
  </div>
</template>

<script setup lang="ts">
/** The lesson's patterns in the editor: edit, hide (spec 07, 7c). */
const { patterns, edit, toggleActive, busy, isAdmin } = useEditPatternList()
</script>
