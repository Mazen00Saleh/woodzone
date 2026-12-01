<script setup lang="ts">
// Standalone, unbranded holding page. Deliberately uses its own look (not the site theme).
definePageMeta({ layout: false })

useHead({ bodyAttrs: { class: 'overflow-hidden' } })
useSeoMeta({
  title: 'Coming soon',
  description: 'Something new is on the way.',
  robots: 'noindex',
  // Override the site-wide (branded) social tags from nuxt.config
  ogTitle: 'Coming soon',
  ogDescription: 'Something new is on the way.',
  ogSiteName: null,
  themeColor: '#0b0b0c'
})
</script>

<template>
  <div class="cs-root relative flex h-[100dvh] w-full items-center justify-center overflow-hidden px-6">
    <!-- Ambient glows and a faint grid -->
    <div class="cs-glow cs-glow-a" aria-hidden="true" />
    <div class="cs-glow cs-glow-b" aria-hidden="true" />
    <div class="cs-grid" aria-hidden="true" />

    <main class="relative z-10 flex max-w-3xl flex-col items-center text-center">
      <p class="cs-in cs-pill" style="--d: 0ms">
        <span class="cs-dot" aria-hidden="true" />
        In progress
      </p>
      <h1 class="cs-in cs-title" style="--d: 120ms">Coming soon</h1>
      <p class="cs-in cs-sub" style="--d: 240ms">We’re putting the finishing touches on something new. Check back shortly.</p>
      <div class="cs-in cs-bar" style="--d: 360ms" aria-hidden="true"><span /></div>
    </main>
  </div>
</template>

<style scoped>
.cs-root {
  background: #0b0b0c;
  color: #f4f4f5;
  font-family: Inter, system-ui, sans-serif;
}

.cs-glow {
  position: absolute;
  border-radius: 9999px;
  filter: blur(90px);
  pointer-events: none;
  animation: cs-breathe 9s ease-in-out infinite;
}
.cs-glow-a {
  width: 46vmax;
  height: 46vmax;
  top: -18vmax;
  left: -12vmax;
  background: radial-gradient(circle, rgba(196, 160, 120, 0.35), transparent 65%);
}
.cs-glow-b {
  width: 40vmax;
  height: 40vmax;
  bottom: -16vmax;
  right: -10vmax;
  background: radial-gradient(circle, rgba(120, 130, 160, 0.28), transparent 65%);
  animation-delay: -4.5s;
}

.cs-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
  background-size: 64px 64px;
  mask-image: radial-gradient(ellipse at center, #000 20%, transparent 70%);
  -webkit-mask-image: radial-gradient(ellipse at center, #000 20%, transparent 70%);
  pointer-events: none;
}

.cs-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.45rem 0.95rem;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.04);
  backdrop-filter: blur(8px);
  font-size: 0.75rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(244, 244, 245, 0.75);
}
.cs-dot {
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 9999px;
  background: #d6b48c;
  box-shadow: 0 0 12px #d6b48c;
  animation: cs-pulse 2s ease-in-out infinite;
}

.cs-title {
  margin-top: 1.75rem;
  font-family: Inter, system-ui, sans-serif;
  font-weight: 600;
  font-size: clamp(3rem, 12vw, 8.5rem);
  line-height: 1;
  padding-bottom: 0.12em; /* room for descenders with background-clip: text */
  letter-spacing: -0.045em;
  background: linear-gradient(180deg, #ffffff 30%, rgba(255, 255, 255, 0.45));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.cs-sub {
  margin-top: 1.5rem;
  max-width: 32rem;
  font-size: clamp(1rem, 2.2vw, 1.125rem);
  line-height: 1.6;
  color: rgba(244, 244, 245, 0.6);
}

.cs-bar {
  position: relative;
  margin-top: 2.75rem;
  width: min(16rem, 60vw);
  height: 2px;
  overflow: hidden;
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.1);
}
.cs-bar span {
  position: absolute;
  inset: 0;
  width: 40%;
  border-radius: inherit;
  background: linear-gradient(90deg, transparent, #d6b48c, transparent);
  animation: cs-sweep 2.4s ease-in-out infinite;
}

/* Entrance */
.cs-in {
  opacity: 0;
  animation: cs-fade-up 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) forwards;
  animation-delay: var(--d);
}

@keyframes cs-fade-up {
  from { opacity: 0; transform: translateY(16px); filter: blur(6px); }
  to { opacity: 1; transform: none; filter: none; }
}
@keyframes cs-breathe {
  0%, 100% { opacity: 0.55; }
  50% { opacity: 1; }
}
@keyframes cs-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.35; }
}
@keyframes cs-sweep {
  from { transform: translateX(-100%); }
  to { transform: translateX(250%); }
}

/* Reduced motion: keep the gentle fades, drop movement */
@media (prefers-reduced-motion: reduce) {
  @keyframes cs-fade-up {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  .cs-bar span { animation: cs-pulse 2.4s ease-in-out infinite; width: 100%; }
}
</style>
