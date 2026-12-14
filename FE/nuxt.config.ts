// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  // Client-only: progress lives in localStorage and questions are random, so
  // there is nothing useful to render on a server. Also suits GitHub Pages.
  ssr: false,
  css: ['~/assets/css/main.css'],
  // Composables are grouped in sub-folders by area (common, content, kana, vocab, quiz, layout).
  imports: { dirs: ['composables/**'] },
  app: {
    head: {
      htmlAttrs: { lang: 'vi' },
      title: 'Nihongo Dojo',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'author', content: 'Tài đẹp trai' },
      ],
    },
  },
})
