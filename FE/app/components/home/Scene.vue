<template>
  <svg class="scenew" viewBox="0 0 700 420" aria-hidden="true">
    <circle cx="196" cy="104" r="50" class="sun" />
    <path d="M150 330 390 96q22-20 44 0L700 340V420H150z" class="mountain" />
    <path d="M336 149 390 96q22-20 44 0l58 54-32 22-24-20-26 26-24-24-24 18z" class="snow" />
    <path d="M90 420c50-110 150-150 250-140s180-70 360-60v200z" class="hillb" />
    <path d="M0 420C40 345 90 288 180 272s170 14 250-14 160-104 270-104v266z" class="hill" />
    <path d="M100 366C150 330 180 318 226 322s80 34 134 24 70-60 116-72 70-14 96-52 30-40 66-58" class="road" stroke-width="16" />
    <g class="gate"><path d="M610 88h76" stroke-width="10" /><path d="M620 106h56" stroke-width="6" /><path d="M628 92v72M668 92v72" stroke-width="8" /></g>
    <path d="M20 420c10-34 22-34 32 0zM508 420c16-54 34-54 50 0zM556 420c12-38 24-38 36 0z" class="bush" />
  </svg>
  <!-- Phones: the same picture, lower, so the four choices stay near the top. -->
  <svg class="scenen" viewBox="0 0 358 270" aria-hidden="true">
    <circle cx="246" cy="36" r="22" class="sun" />
    <g transform="scale(1 .82)">
      <path d="M20 170 150 34q16-14 32 0l150 136v60H20z" class="mountain" />
      <path d="M112 74 150 34q16-14 32 0l44 40-22 16-18-15-18 20-18-20-18 16z" class="snow" />
      <path d="M0 190c60-60 130-50 190-60s110-60 168-54v254H0z" class="hillb" />
      <path d="M0 214c50-34 110-20 170-36s110-66 188-62v214H0z" class="hill" />
      <path d="M78 282C130 300 190 306 250 284s60-52-10-62-50-40 20-50 40-28 52-46" class="road" stroke-width="13" />
      <g class="gate"><path d="M284 58h56" stroke-width="8" /><path d="M292 73h40" stroke-width="5" /><path d="M298 62v62M326 62v62" stroke-width="6" /></g>
    </g>
  </svg>
</template>

<style scoped>
svg{width:100%;height:auto}
.scenew{display:none}.scenen{display:block}
@media(min-width:600px){.scenew{display:block}.scenen{display:none}}
.sun{fill:var(--scene-sun)}.mountain{fill:var(--scene-mountain)}.snow{fill:var(--scene-snow)}
.hillb{fill:var(--scene-hill-back)}.hill{fill:var(--scene-hill)}.bush{fill:var(--scene-bush)}
.road,.gate{fill:none;stroke-linecap:round}
.road{stroke:var(--scene-trail)}.gate{stroke:var(--ver)}
</style>
