<script setup lang="ts">
import { mainNav } from '~/data/navigation'

const open = ref(false)
onMounted(() => {
  const onKey = (e: KeyboardEvent) => e.key === 'Escape' && (open.value = false)
  window.addEventListener('keydown', onKey)
  onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
})
const route = useRoute()
watch(() => route.fullPath, () => (open.value = false))

// The pill tightens slightly once the page is scrolled.
const scrolled = ref(false)
onMounted(() => {
  const onScroll = () => (scrolled.value = window.scrollY > 40)
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
})
</script>

<template>
  <header class="fixed inset-x-0 top-3 z-40 px-3 sm:top-4 sm:px-4">
    <div class="glass-strong glass-shine mx-auto flex items-center justify-between rounded-full py-2 pl-5 pr-2.5 transition-[max-width] duration-700 ease-out-expo" :class="scrolled ? 'max-w-4xl' : 'max-w-5xl'">
      <NuxtLink to="/" aria-label="Wood Zone home" class="shrink-0">
        <img src="/images/logo/logo-dark.png" alt="Wood Zone" class="h-9 w-auto" width="800" height="362" />
      </NuxtLink>

      <nav class="hidden items-center gap-1 md:flex" aria-label="Main">
        <NuxtLink v-for="item in mainNav" :key="item.to" :to="item.to" class="nav-link">{{ item.label }}</NuxtLink>
      </nav>

      <button
        class="grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-white/60 md:hidden"
        :aria-expanded="open"
        aria-controls="mobile-nav"
        aria-label="Menu"
        @click="open = !open"
      >
        <span class="relative block h-4 w-5" aria-hidden="true">
          <span class="bar top-[3px]" :class="open ? 'translate-y-[5px] rotate-45' : ''" />
          <span class="bar top-[11px]" :class="open ? '-translate-y-[3px] -rotate-45' : ''" />
        </span>
      </button>
    </div>

    <Transition name="mobile-nav">
      <nav v-if="open" id="mobile-nav" class="glass-strong glass-shine mx-auto mt-2 max-w-5xl origin-top-right rounded-3xl p-2 md:hidden" aria-label="Mobile">
        <NuxtLink
          v-for="(item, i) in mainNav"
          :key="item.to"
          :to="item.to"
          class="nav-link mobile-nav-item block !rounded-2xl !py-3 !text-base"
          :style="{ '--i': i }"
        >{{ item.label }}</NuxtLink>
      </nav>
    </Transition>
  </header>
</template>

<style scoped>
/* Burger bars: two lines that rotate into a cross. */
.bar {
  position: absolute;
  left: 0;
  height: 2px;
  width: 100%;
  border-radius: 9999px;
  background: currentColor;
  transition: transform 500ms cubic-bezier(0.16, 1, 0.3, 1);
}

/* Panel drops from the button, softens into focus, then the links follow one by one. */
.mobile-nav-enter-active,
.mobile-nav-leave-active {
  transition: opacity 350ms cubic-bezier(0.16, 1, 0.3, 1), transform 450ms cubic-bezier(0.16, 1, 0.3, 1), filter 350ms ease;
}
.mobile-nav-enter-from,
.mobile-nav-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.94);
  filter: blur(8px);
}
.mobile-nav-enter-active .mobile-nav-item {
  transition: opacity 500ms cubic-bezier(0.16, 1, 0.3, 1), transform 600ms cubic-bezier(0.16, 1, 0.3, 1);
  transition-delay: calc(80ms + var(--i) * 60ms);
}
.mobile-nav-enter-from .mobile-nav-item {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
