/**
 * Who may open which page.
 * - The content editor lives under `/admin` and needs `canEdit`; `/admin/login` is its sign-in
 *   page (docs/spec/08-public-learning.md, K3).
 * - While learning is public (`PUBLIC_LEARNING=1` on the server, spec 08), every learning page
 *   is open and `/login`, `/register` go home (K7).
 * - Otherwise every page needs a signed-in user (decision D5), except the ones on the `auth`
 *   layout (`/login`, `/register`); signed-in users skip those and go home.
 * The vocabulary starts loading in the background once the learner may see it.
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const auth = useAuth()
  await auth.ready()

  if (to.path === '/admin/login') {
    if (auth.user?.canEdit) return navigateTo('/admin')
    return
  }
  if (to.path === '/admin' || to.path.startsWith('/admin/')) {
    if (!auth.user) return navigateTo({ path: '/admin/login', query: { next: to.fullPath } })
    if (!auth.user.canEdit) return navigateTo('/')
    return
  }

  const open = to.meta.layout === 'auth'
  if (auth.publicLearning) {
    if (open) return navigateTo('/')
    void useMinna().load()
    return
  }
  if (!auth.user) {
    if (open) return
    return navigateTo({ path: '/login', query: to.fullPath === '/' ? {} : { next: to.fullPath } })
  }
  if (open) return navigateTo('/')
  void useMinna().load()
})
