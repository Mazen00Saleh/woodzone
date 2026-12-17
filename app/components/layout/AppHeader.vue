<script setup lang="ts">
import { mainNav } from '~/data/navigation'

const open = ref(false)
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
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
          <path v-if="!open" d="M4 8h16M4 16h16" />
          <path v-else d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>

    <nav v-show="open" id="mobile-nav" class="glass-strong glass-shine mx-auto mt-2 max-w-5xl rounded-3xl p-2 md:hidden" aria-label="Mobile">
      <NuxtLink v-for="item in mainNav" :key="item.to" :to="item.to" class="nav-link block !rounded-2xl !py-3 !text-base">{{ item.label }}</NuxtLink>
    </nav>
  </header>
</template>
