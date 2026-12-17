<script setup lang="ts">
definePageMeta({ layout: 'admin' })
useSeoMeta({ title: 'Projects | Wood Zone dashboard', robots: 'noindex, nofollow' })

const flash = useFlash()
const shown = ref(flash.value)
flash.value = null // show once, then forget
onMounted(() => { if (shown.value?.type === 'success') setTimeout(() => (shown.value = null), 8000) })
const { data: projects, status, error, refresh } = await useAdminProjects()
const loading = computed(() => status.value === 'pending' || status.value === 'idle')
</script>

<template>
  <div>
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-2xl font-semibold sm:text-3xl">Projects</h1>
        <p class="mt-1 text-charcoal/60">All projects, including drafts that visitors can’t see.</p>
      </div>
      <NuxtLink to="/admin/projects/create" class="rounded-md bg-wood px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-wood-light">New project</NuxtLink>
    </div>

    <div
      v-if="shown"
      class="mt-5 flex items-start justify-between gap-3 rounded-md px-3 py-2.5 text-sm"
      :class="shown.type === 'success' ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900'"
      :role="shown.type === 'success' ? 'status' : 'alert'"
    >
      <span>{{ shown.text }}</span>
      <button type="button" class="shrink-0 text-xs underline" @click="shown = null">Dismiss</button>
    </div>

    <div v-if="error" class="mt-8 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
      Projects could not be loaded.
      <button type="button" class="ml-2 font-medium underline" @click="() => refresh()">Try again</button>
    </div>

    <div v-else class="mt-8 overflow-hidden rounded-lg border border-stone bg-white">
      <div v-if="loading" class="space-y-3 p-5">
        <div v-for="n in 4" :key="n" class="h-5 animate-pulse rounded bg-stone-light" />
      </div>
      <div v-else-if="!projects.length" class="p-8 text-center">
        <p class="text-sm text-charcoal/60">No projects yet.</p>
        <NuxtLink to="/admin/projects/create" class="mt-4 inline-block rounded-md bg-wood px-4 py-2 text-sm font-medium text-white hover:bg-wood-light">Create your first project</NuxtLink>
      </div>
      <table v-else class="w-full text-left text-sm">
        <thead class="border-b border-stone bg-[#faf9f7] text-xs uppercase tracking-wider text-charcoal/50">
          <tr>
            <th scope="col" class="px-3 py-3 font-medium sm:px-5">Project</th>
            <th scope="col" class="px-3 py-3 font-medium sm:px-5">Status</th>
            <th scope="col" class="hidden px-5 py-3 font-medium sm:table-cell">Media</th>
            <th scope="col" class="hidden px-5 py-3 font-medium md:table-cell">Last edited</th>
            <th scope="col" class="px-3 py-3 sm:px-5"><span class="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody class="divide-y divide-stone">
          <tr v-for="p in projects" :key="p.id">
            <td class="max-w-0 px-3 py-4 sm:max-w-none sm:px-5">
              <p class="truncate font-medium">{{ p.title }}</p>
              <p class="mt-0.5 truncate text-xs text-charcoal/50">/projects/{{ p.slug }}</p>
            </td>
            <td class="max-w-0 px-3 py-4 sm:max-w-none sm:px-5"><StatusBadge :published="p.is_published" /></td>
            <td class="hidden px-5 py-4 tabular-nums text-charcoal/70 sm:table-cell">{{ p.media_count }}</td>
            <td class="hidden px-5 py-4 text-charcoal/70 md:table-cell">{{ formatAdminDate(p.updated_at) }}</td>
            <td class="px-3 py-4 text-right sm:px-5">
              <NuxtLink :to="`/admin/projects/${p.id}/edit`" class="font-medium text-wood hover:underline" :aria-label="`Edit ${p.title}`">Edit</NuxtLink>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
