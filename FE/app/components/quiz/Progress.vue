<template>
  <div class="prog">
    <div class="track" role="progressbar" :aria-label="label" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="Math.round(fraction * 100)">
      <i :style="{ width: fraction * 100 + '%' }" />
    </div>
    <span v-if="count" class="pcount">{{ count }}</span>
    <button class="pstop" type="button" aria-label="Dừng bài" title="Dừng bài" @click="onStop"><AppIcon name="close" /></button>
    <Teleport to="body">
      <!-- Keys stay inside the dialog: the page's own handler listens on the document. -->
      <div v-if="asking" class="mask" tabindex="-1" @click.self="resume" @keydown.stop @keydown.esc="resume">
        <div class="panel" role="alertdialog" aria-modal="true" aria-labelledby="qstop" aria-describedby="qstopd">
          <h2 id="qstop" class="askt">Dừng bài này?</h2>
          <p id="qstopd" class="sub">Dừng lại thì lần sau phải làm bài này từ đầu.</p>
          <div class="btns">
            <button v-autofocus class="btn" type="button" @click="resume">Làm tiếp</button>
            <button class="btn ghost" type="button" @click="leave">Dừng bài</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
/**
 * Progress line at the top of a round, the only bar left while one runs (spec 09, R1 and 4b):
 * ✕, the line and `count`. `label` names the line for screen readers.
 */
const props = defineProps<{
  label: string
  fraction: number
  /** Short position, such as `2/29`. */
  count?: string
  /** Something has been answered: stopping asks first. */
  started: boolean
}>()
const emit = defineEmits<{ stop: [] }>()
const { asking, onStop, resume, leave } = useQuizProgress(props, () => emit('stop'))
</script>
