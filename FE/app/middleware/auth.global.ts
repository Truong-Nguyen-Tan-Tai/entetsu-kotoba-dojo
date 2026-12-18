/**
 * Every page needs a signed-in user (decision D5), except the ones on the `auth` layout
 * (`/login`, `/register`). Signed-in users skip those and go home.
 * Once signed in, the vocabulary starts loading in the background (it needs the session).
 * The content editor (`/ja/edit/…`) needs `canEdit` (docs/spec/07-content-editor.md, C1 and "Mở soạn bài").
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const auth = useAuth()
  await auth.ready()
  const open = to.meta.layout === 'auth'

  if (!auth.user) {
    if (open) return
    return navigateTo({ path: '/login', query: to.fullPath === '/' ? {} : { next: to.fullPath } })
  }
  if (open) return navigateTo('/')
  if (to.path.startsWith('/ja/edit') && !auth.user.canEdit) return navigateTo('/')
  void useMinna().load()
})
