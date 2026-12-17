<script setup lang="ts">
definePageMeta({ layout: 'admin' })
useSeoMeta({ title: 'Overview | Wood Zone dashboard', robots: 'noindex, nofollow' })

const { data: projects, status, error, refresh } = await useAdminProjects()
const loading = computed(() => status.value === 'pending' || status.value === 'idle')

const stats = computed(() => {
  const all = projects.value
  const published = all.filter((p) => p.is_published).length
  return [
    { label: 'Projects', value: all.length },
    { label: 'Published', value: published },
    { label: 'Drafts', value: all.length - published }
  ]
})
const recent = computed(() => projects.value.slice(0, 5))
</script>

<template>
  <div>
    <h1 class="text-2xl font-semibold sm:text-3xl">Overview</h1>
    <p class="mt-1 text-charcoal/60">A summary of your projects.</p>

    <div v-if="error" class="mt-8 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
      Projects could not be loaded.
      <button type="button" class="ml-2 font-medium underline" @click="() => refresh()">Try again</button>
    </div>

    <template v-else>
      <div class="mt-8 grid gap-4 sm:grid-cols-3">
        <div v-for="s in stats" :key="s.label" class="rounded-lg border border-stone bg-white p-5">
          <p class="text-sm text-charcoal/60">{{ s.label }}</p>
          <p class="mt-2 text-3xl font-semibold tabular-nums">
            <span v-if="loading" class="inline-block h-8 w-10 animate-pulse rounded bg-stone-light" />
            <template v-else>{{ s.value }}</template>
          </p>
        </div>
      </div>

      <section class="mt-10">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold">Recently edited</h2>
          <NuxtLink v-if="projects.length" to="/admin/projects" class="text-sm font-medium text-wood hover:underline">View all</NuxtLink>
        </div>

        <div class="mt-4 overflow-hidden rounded-lg border border-stone bg-white">
          <div v-if="loading" class="space-y-3 p-5">
            <div v-for="n in 3" :key="n" class="h-5 animate-pulse rounded bg-stone-light" />
          </div>
          <div v-else-if="!recent.length" class="p-8 text-center">
            <p class="text-sm text-charcoal/60">No projects yet.</p>
            <NuxtLink to="/admin/projects/create" class="mt-4 inline-block rounded-md bg-wood px-4 py-2 text-sm font-medium text-white hover:bg-wood-light">Create your first project</NuxtLink>
          </div>
          <ul v-else class="divide-y divide-stone">
            <li v-for="p in recent" :key="p.id">
              <NuxtLink :to="`/admin/projects/${p.id}/edit`" class="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-[#faf9f7]">
                <div class="min-w-0">
                  <p class="truncate font-medium">{{ p.title }}</p>
                  <p class="mt-0.5 text-sm text-charcoal/50">Edited {{ formatAdminDate(p.updated_at) }}</p>
                </div>
                <StatusBadge :published="p.is_published" />
              </NuxtLink>
            </li>
          </ul>
        </div>
      </section>
    </template>
  </div>
</template>
