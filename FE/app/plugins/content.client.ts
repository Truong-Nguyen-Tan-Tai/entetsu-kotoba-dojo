/**
 * Starts loading the vocabulary from the backend as soon as the app opens, without
 * waiting for it: the kana pages do not need it, and the vocab page shows a loading
 * or error state until it arrives.
 */
export default defineNuxtPlugin(() => {
  void useMinna().load()
})
