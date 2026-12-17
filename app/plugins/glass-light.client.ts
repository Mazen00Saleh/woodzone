// Moves the highlight on frosted-glass panels to follow the pointer (see .glass-shine::after in main.css).
export default defineNuxtPlugin(() => {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

  let frame = 0
  let el: HTMLElement | null = null
  let x = 0
  let y = 0

  window.addEventListener(
    'pointermove',
    (e) => {
      const target = (e.target as Element | null)?.closest?.('.glass-shine') as HTMLElement | null
      if (!target) return
      el = target
      x = e.clientX
      y = e.clientY
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        if (!el) return
        const r = el.getBoundingClientRect()
        el.style.setProperty('--mx', `${x - r.left}px`)
        el.style.setProperty('--my', `${y - r.top}px`)
      })
    },
    { passive: true }
  )
})
