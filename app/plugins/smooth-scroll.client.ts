// Momentum ("inertia") scrolling for the public site, using Lenis. It is switched off on the dashboard,
// where forms and text areas need ordinary scrolling. The site deliberately plays this motion for everyone.
import Lenis from 'lenis'

export default defineNuxtPlugin((nuxtApp) => {
  let lenis: Lenis | null = null
  let frame = 0

  const start = () => {
    if (lenis) return
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, touchMultiplier: 1.4 })
    const loop = (time: number) => {
      lenis?.raf(time)
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
  }
  const stop = () => {
    cancelAnimationFrame(frame)
    lenis?.destroy()
    lenis = null
  }
  const sync = (path: string) => (path.startsWith('/admin') ? stop() : start())

  sync(window.location.pathname)
  nuxtApp.hook('page:finish', () => sync(window.location.pathname))

  return {
    provide: {
      lenis: {
        scrollTo: (target: number | string | HTMLElement, options?: Record<string, unknown>) =>
          lenis ? lenis.scrollTo(target as never, options as never) : window.scrollTo({ top: typeof target === 'number' ? target : 0, behavior: 'smooth' })
      }
    }
  }
})
