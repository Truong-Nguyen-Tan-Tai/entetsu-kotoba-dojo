// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  // Not 3000: the owner runs other projects' dev servers there.
  devServer: { port: 3080 },
  // Client-only: progress is per learner and questions are random, so there is
  // nothing useful to render on a server.
  ssr: false,
  // The API is on the same origin: in production Apache forwards /api to the backend;
  // in development this forwards it to the backend running locally (BE/, npm run start:dev),
  // or, with API_PROXY_TARGET=https://kotoba.entetsu.org in FE/.env, to the staging server.
  nitro: {
    devProxy: {
      '/api': { target: `${process.env.API_PROXY_TARGET ?? 'http://127.0.0.1:3001'}/api`, changeOrigin: true },
    },
  },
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
      // Applies the saved light/dark choice before the app starts, so the page does not flash (useTheme).
      script: [{ innerHTML: "try{var t=localStorage.getItem('kd-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}" }],
    },
  },
})
