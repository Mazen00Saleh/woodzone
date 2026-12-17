<script setup lang="ts">
const { signOut } = useAdminAuth()
const user = useSupabaseUser()
const route = useRoute()
const signingOut = ref(false)

const { data: newCount } = useNewEnquiryCount()
// Simple 20x20 line icons (24-unit paths)
const nav = computed(() => [
  { label: 'Overview', to: '/admin', exact: true, badge: 0, icon: 'M4 5h6v6H4zM14 5h6v6h-6zM4 15h6v4H4zM14 15h6v4h-6z' },
  { label: 'Projects', to: '/admin/projects', exact: false, badge: 0, icon: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' },
  { label: 'Enquiries', to: '/admin/enquiries', exact: false, badge: newCount.value, icon: 'M3 7l9 6 9-6M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z' }
])

// On phones the sidebar slides in over the page.
const open = ref(false)
watch(() => route.fullPath, () => (open.value = false))
watch(open, (v) => {
  document.body.style.overflow = v ? 'hidden' : ''
})
onMounted(() => {
  const onKey = (e: KeyboardEvent) => e.key === 'Escape' && (open.value = false)
  window.addEventListener('keydown', onKey)
  onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKey)
    document.body.style.overflow = ''
  })
})

async function logout() {
  signingOut.value = true
  await signOut()
  await navigateTo('/admin/login')
}

useHead({ meta: [{ name: 'robots', content: 'noindex, nofollow' }] })
</script>

<template>
  <div class="admin-ui min-h-screen bg-[#f6f5f2]">
    <!-- Phone top bar -->
    <header class="sticky top-0 z-30 flex items-center justify-between border-b border-stone bg-white px-4 py-3 lg:hidden">
      <NuxtLink to="/admin" class="flex items-center gap-2.5">
        <img src="/images/logo/logo-dark.png" alt="Wood Zone" class="h-8 w-auto" width="800" height="362" />
        <span class="text-sm font-medium text-charcoal/60">Dashboard</span>
      </NuxtLink>
      <button
        type="button"
        class="grid h-10 w-10 place-items-center rounded-md border border-stone text-charcoal/80"
        :aria-expanded="open"
        aria-controls="admin-sidebar"
        aria-label="Open menu"
        @click="open = true"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
      </button>
    </header>

    <Transition enter-active-class="transition-opacity duration-200" leave-active-class="transition-opacity duration-200" enter-from-class="opacity-0" leave-to-class="opacity-0">
      <div v-if="open" class="fixed inset-0 z-40 bg-charcoal/40 lg:hidden" aria-hidden="true" @click="open = false" />
    </Transition>

    <!-- Sidebar: fixed on large screens, a slide-in drawer on phones -->
    <aside
      id="admin-sidebar"
      class="fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-stone bg-white transition-transform duration-300 ease-out lg:z-20 lg:w-60 lg:translate-x-0"
      :class="open ? 'translate-x-0' : '-translate-x-full'"
      aria-label="Dashboard"
    >
      <div class="flex items-center justify-between px-5 pb-4 pt-5">
        <NuxtLink to="/admin" class="block">
          <img src="/images/logo/logo-dark.png" alt="Wood Zone" class="h-10 w-auto" width="800" height="362" />
          <span class="mt-1 block text-xs text-charcoal/50">Dashboard</span>
        </NuxtLink>
        <button type="button" class="grid h-9 w-9 place-items-center rounded-md text-charcoal/60 hover:bg-stone-light lg:hidden" aria-label="Close menu" @click="open = false">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>

      <nav class="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        <NuxtLink
          v-for="item in nav"
          :key="item.to"
          :to="item.to"
          class="group flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-charcoal/70 transition-colors hover:bg-stone-light hover:text-charcoal"
          :exact-active-class="item.exact ? '!bg-stone-light !text-charcoal' : undefined"
          :active-class="item.exact ? undefined : '!bg-stone-light !text-charcoal'"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" class="shrink-0 text-charcoal/50 group-hover:text-charcoal" aria-hidden="true"><path :d="item.icon" /></svg>
          <span class="flex-1">{{ item.label }}</span>
          <span v-if="item.badge" class="rounded-full bg-wood px-1.5 py-0.5 text-[11px] font-medium text-white">{{ item.badge }}</span>
        </NuxtLink>
      </nav>

      <div class="border-t border-stone p-4">
        <p v-if="user?.email" class="truncate text-xs text-charcoal/55" :title="user.email">{{ user.email }}</p>
        <button
          type="button"
          class="mt-3 w-full rounded-md border border-stone px-3 py-2 text-sm font-medium text-charcoal/80 transition-colors hover:border-charcoal/30 hover:text-charcoal disabled:opacity-60"
          :disabled="signingOut"
          @click="logout"
        >
          {{ signingOut ? 'Signing out…' : 'Sign out' }}
        </button>
      </div>
    </aside>

    <main class="px-5 py-6 sm:px-8 sm:py-9 lg:pl-[17rem] lg:pr-8">
      <div class="mx-auto max-w-5xl">
        <slot />
      </div>
    </main>
  </div>
</template>
