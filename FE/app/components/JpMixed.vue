<template><template v-for="(r, i) in runs" :key="i"><span v-if="r.jp" class="kana">{{ r.text }}</span><template v-else>{{ r.text }}</template></template></template>

<script setup lang="ts">
/**
 * A Vietnamese sentence that mentions kana: only the kana is in the Japanese font, because that
 * font breaks Vietnamese stacked accents (spec 09, F2). Do not put the sentence itself in `.kana`.
 */
const props = defineProps<{ text: string }>()
const { runs } = useJpMixed(props)
</script>
