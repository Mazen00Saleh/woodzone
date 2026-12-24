<script setup lang="ts">
// Reachable only by typing /admin/usage (deliberately not linked from the dashboard menu).
// Protected by the same admin sign-in as every /admin page; the API behind it checks admin again.
definePageMeta({ layout: 'admin' })
useSeoMeta({ title: 'Storage usage | Wood Zone dashboard', robots: 'noindex, nofollow' })

type Usage = { bytes: number; files: number; limitBytes: number }

const { data, status, error, refresh } = await useFetch<Usage>('/api/admin/usage', { server: false, lazy: true, key: 'admin-usage' })
const loading = computed(() => !data.value && (status.value === 'pending' || status.value === 'idle'))
</script>

<template>
  <div class="max-w-3xl">
    <h1 class="text-2xl font-semibold sm:text-3xl">Storage usage</h1>
    <p class="mt-1 text-charcoal/60">
      How much of Supabase’s free storage the project photos and videos are using. Uploads pause automatically at 95%.
    </p>

    <div v-if="error" class="mt-8 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
      Usage could not be loaded.
      <button type="button" class="ml-2 font-medium underline" @click="() => refresh()">Try again</button>
    </div>

    <div v-else-if="loading" class="mt-8 h-24 animate-pulse rounded-xl bg-stone-light" />

    <div v-else-if="data" class="mt-8 space-y-4">
      <UsageMeter label="Storage" hint="Counted from the photos and videos saved in the dashboard." :used="data.bytes" :limit="data.limitBytes" :format="formatBytes" />
      <p class="-mt-1 text-sm text-charcoal/60">{{ data.files.toLocaleString('en-US') }} file{{ data.files === 1 ? '' : 's' }} stored.</p>

      <div class="rounded-lg border border-stone bg-white p-4 text-sm text-charcoal/70">
        <p class="font-medium text-charcoal">Check downloads in Supabase</p>
        <p class="mt-1">
          The free plan also limits how much visitors can download each month: 5 GB, plus 5 GB served from Supabase’s cache. Every video view counts.
          This page can’t measure it. If the limit keeps being passed, Supabase can block the whole site until the next billing month.
        </p>
        <a href="https://supabase.com/dashboard/org/_/usage" target="_blank" rel="noopener" class="mt-2 inline-block font-medium text-wood underline">Open Supabase usage</a>
      </div>

      <button type="button" class="rounded-md border border-stone bg-white px-3 py-2 text-sm font-medium text-charcoal/80 hover:border-charcoal/30" @click="() => refresh()">Refresh</button>
    </div>
  </div>
</template>
