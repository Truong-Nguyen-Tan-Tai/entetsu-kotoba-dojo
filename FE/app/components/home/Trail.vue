<template>
  <div class="scene">
    <HomeScene />
    <template v-if="ready">
      <ol class="trail" :aria-label="`Con đường ${range}`">
        <li v-for="s in spots" :key="s.no" :class="s.state" :style="s.style">
          <button type="button" class="spot" :aria-label="s.label" :aria-current="s.current ? 'step' : undefined" @click="choose(s.no)">
            <span class="spotn">{{ s.mark }}</span>
            <span class="spotl">{{ s.title }}</span>
          </button>
        </li>
      </ol>
      <div v-if="current" ref="runner" class="runner" :style="current.style" aria-hidden="true">
        <img src="/mascot/mascot-perfect.svg" alt="" width="104" height="104">
        <span class="podium">{{ current.no }}</span>
      </div>
      <div v-if="stages > 1" class="stagenav">
        <button type="button" aria-label="Chặng trước" :disabled="stage === 0" @click="move(-1)"><AppIcon name="back" /></button>
        <span aria-live="polite">{{ range }}</span>
        <button type="button" class="fwd" aria-label="Chặng sau" :disabled="stage === stages - 1" @click="move(1)"><AppIcon name="back" /></button>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
/** The home picture: the textbook lessons as stops on the road up to the dojo gate, five at a time (spec 05, section 3). Choosing one slides the samurai there. */
const { ready, spots, current, runner, stage, stages, range, move, choose } = useLessonTrail()
</script>
