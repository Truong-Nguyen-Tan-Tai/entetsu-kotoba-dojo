/** Document head shared by every page. The favicon path follows the base URL, which differs per host. */
export function useAppHead() {
  useHead({ link: [{ rel: 'icon', type: 'image/svg+xml', href: useRuntimeConfig().app.baseURL + 'favicon.svg' }] })
}
