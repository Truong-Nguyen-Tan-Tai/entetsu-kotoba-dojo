<template>
  <div v-if="shown" class="door" :class="{ open: opening, still: reduced }" aria-hidden="true" @click="skip">
    <div class="leaf left" />
    <div class="leaf right" />
    <div class="greet" :class="{ long }">
      <span class="g1">{{ line1 }}</span>
      <span class="g2">{{ line2 }}</span>
      <BeltBadge v-if="belt" class="gb" :level="belt.level" :role="belt.role" size="lg" text />
    </div>
  </div>
</template>

<style scoped>
.door {
  --wood: #5b4331;
  --paper: #f5efe0;
  position: fixed;
  inset: 0;
  z-index: 1000;
  overflow: hidden;
  cursor: pointer;
}

/* Two shoji leaves: a wooden frame with a kumiko lattice over paper. */
.leaf {
  position: absolute;
  top: 0;
  bottom: 0;
  /* 1px of overlap, so no gap shows at the seam when the width is odd. */
  width: calc(50% + 1px);
  box-sizing: border-box;
  background-color: var(--paper);
  /* 4 × 5 panes; the tiles' first lines sit under the frame. */
  background-image:
    linear-gradient(to right, var(--wood) 3px, transparent 3px),
    linear-gradient(to bottom, var(--wood) 3px, transparent 3px);
  background-size: 25% 20%;
  background-position: -3px -3px;
  border: 14px solid var(--wood);
  box-shadow: inset 0 0 40px rgba(91, 67, 49, .18);
  transition: transform .8s cubic-bezier(.65, 0, .35, 1);
  will-change: transform;
}
.left { left: 0; border-right-width: 5px; }
.right { right: 0; border-left-width: 5px; }

/* Door pulls (hikite) next to the seam. */
.leaf::after {
  content: "";
  position: absolute;
  top: 50%;
  width: 14px;
  height: 46px;
  margin-top: -23px;
  border-radius: 7px;
  background: var(--wood);
  box-shadow: inset 0 0 0 3px #3f2e21;
}
.left::after { right: 14px; }
.right::after { left: 14px; }

.open .left { transform: translateX(-100%); }
.open .right { transform: translateX(100%); }

.greet {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 22px 36px;
  background: var(--paper);
  border: 3px solid var(--wood);
  border-radius: 6px;
  color: #2b2018;
  font-family: "Hiragino Maru Gothic ProN", "Hiragino Sans", "Yu Gothic UI", "Yu Gothic", "Meiryo", "Noto Sans JP", sans-serif;
  font-weight: 700;
  white-space: nowrap;
  animation: greet-in .45s ease-out both;
}
.g1 { font-size: clamp(32px, 7vw, 52px); letter-spacing: .08em; }
/* Vietnamese (Chào anh Tài): the Japanese fonts above cannot stack its diacritics, so the system font. */
.g2 { font-family: var(--sans); font-size: clamp(16px, 3vw, 22px); letter-spacing: .08em; opacity: .75; }
/* A welcome message: a sentence, so normal spacing, and it wraps. */
.long { white-space: normal; width: min(560px, 86vw); text-align: center; }
.long .g2 { letter-spacing: .02em; line-height: 1.4; opacity: .9; }
/* The belt on the paper: dark text whatever the theme, and the system font for the Vietnamese name. */
.gb { margin-top: 8px; font-family: var(--sans); text-align: left; white-space: nowrap; }
.greet .gb :deep(small) { color: #5b4331; }
/* An animation, not a transition: greet-in's fill would otherwise keep the opacity at 1. */
.open .greet { animation: greet-out .25s ease-in both; }

@keyframes greet-in {
  from { opacity: 0; transform: translate(-50%, calc(-50% + 8px)); }
  to { opacity: 1; transform: translate(-50%, -50%); }
}
@keyframes greet-out {
  from { opacity: 1; }
  to { opacity: 0; }
}

/* Reduce motion: the doors stay put and the whole layer fades out. */
.still .leaf { transition: none; }
.still .greet,
.still.open .greet { animation: none; }
.still.open .left,
.still.open .right { transform: none; }
.still { transition: opacity .3s; }
.still.open { opacity: 0; }
</style>

<script setup lang="ts">
const { shown, opening, reduced, line1, line2, long, belt, skip } = useDojoDoor()
</script>
