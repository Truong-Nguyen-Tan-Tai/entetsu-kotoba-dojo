/**
 * v-autofocus: focuses the element when it appears, without scrolling to it.
 * Used on the primary "next" button and on answer inputs, so the keyboard flow
 * (Enter to continue, typing straight away) works after each step.
 */
export default defineNuxtPlugin(nuxtApp => {
  nuxtApp.vueApp.directive<HTMLElement, boolean | undefined>('autofocus', {
    mounted(el, binding) {
      if (binding.value !== false) el.focus({ preventScroll: true })
    },
  })
})
