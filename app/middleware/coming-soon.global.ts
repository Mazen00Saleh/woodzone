import { isOpenPath } from '~/data/launch'

export default defineNuxtRouteMiddleware((to) => {
  if (!isOpenPath(to.path)) {
    return navigateTo('/coming-soon', { redirectCode: 302 })
  }
})
