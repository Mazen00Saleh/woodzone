// Guards every /admin route. Admin pages render in the browser only (routeRules ssr: false),
// so this runs client-side with the user's Supabase session.
export default defineNuxtRouteMiddleware(async (to) => {
  if (!to.path.startsWith('/admin') || import.meta.server) return

  const { currentAdminStatus, signOut } = useAdminAuth()
  const status = await currentAdminStatus().catch(() => 'signed-out' as const)

  if (to.path === '/admin/login') {
    if (status === 'admin') return navigateTo(safeAdminRedirect(to.query.redirect))
    return
  }

  if (status === 'admin') return
  if (status === 'not-admin') await signOut()
  return navigateTo({ path: '/admin/login', query: to.fullPath === '/admin' ? {} : { redirect: to.fullPath } })
})
