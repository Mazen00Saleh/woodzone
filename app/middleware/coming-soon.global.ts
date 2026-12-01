import { launch } from '~/data/launch'

export default defineNuxtRouteMiddleware((to) => {
  if (!launch.enabled || to.path === '/coming-soon') return
  const path = to.path.replace(/\/+$/, '') || '/'
  if (!launch.openPaths.includes(path)) {
    return navigateTo('/coming-soon', { redirectCode: 302 })
  }
})
