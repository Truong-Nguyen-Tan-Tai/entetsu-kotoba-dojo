<template>
  <div class="petals" aria-hidden="true">
    <span v-for="p in petals" :key="p.id" class="petal" :style="p.style">
      <svg viewBox="0 0 20 20"><path d="M10 20C2 15 1 7 6 1l4 4 4-4c5 6 4 14-4 19z" /></svg>
    </span>
  </div>
</template>

<style scoped>
.petals{position:fixed;inset:0;z-index:1;overflow:hidden;pointer-events:none;container-type:size}
/* They blow in from the top right: --drift is how far left a petal goes on its way down, so the starting places reach that far past the right edge. */
.petal{--drift:min(80cqh,70cqw);position:absolute;top:-24px;left:calc(var(--at)*(100cqw + var(--drift)));width:var(--size);height:var(--size);animation:fall var(--fall) linear var(--delay) infinite}
.petal svg{display:block;width:100%;height:100%;fill:var(--scene-petal);animation:sway var(--sway) ease-in-out var(--delay) infinite alternate}
.petal:nth-child(3n) svg{fill:var(--scene-petal2)}
/* Only transforms move, so the browser never lays the page out again. */
@keyframes fall{to{transform:translate(calc(-1*var(--drift)),calc(100cqh + 48px))}}
@keyframes sway{from{transform:translateX(-14px) rotate(-50deg)}to{transform:translateX(14px) rotate(70deg)}}
@media(max-width:599px){.petal:nth-child(n+17){display:none}}
@media(prefers-reduced-motion:reduce){.petals{display:none}}
</style>

<script setup lang="ts">
/** Cherry petals falling over the whole home screen: in front of the boxes and hills, behind their text and the lesson stops (z-index in main.css), under the header. Decoration only; off with reduced motion. */
const { petals } = usePetals()
</script>
