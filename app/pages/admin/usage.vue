<script setup lang="ts">
// Reachable only by typing /admin/usage (deliberately not linked from the dashboard menu).
// Protected by the same admin sign-in as every /admin page; the API behind it checks admin again.
definePageMeta({ layout: 'admin' })
useSeoMeta({ title: 'Storage usage | Wood Zone dashboard', robots: 'noindex, nofollow' })

type Usage = {
  month: string
  limits: { storageBytes: number; classA: number; classB: number }
  storage: { bytes: number; files: number }
  operations: { available: boolean; classA: number; classB: number; cloudflareStorageBytes: number | null } | null
}

const { data, status, error, refresh } = await useFetch<Usage>('/api/admin/usage', { server: false, lazy: true, key: 'admin-usage' })
const loading = computed(() => !data.value && (status.value === 'pending' || status.value === 'idle'))

const number = (n: number) => n.toLocaleString('en-US')
const monthLabel = computed(() =>
  data.value ? new Date(`${data.value.month}-01T00:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : ''
)
</script>

<template>
  <div class="max-w-3xl">
    <h1 class="text-2xl font-semibold sm:text-3xl">Storage usage</h1>
    <p class="mt-1 text-charcoal/60">
      How much of the free Cloudflare R2 allowance the project photos and videos are using. Uploads pause automatically at 95%.
    </p>

    <div v-if="error" class="mt-8 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
      Usage could not be loaded.
      <button type="button" class="ml-2 font-medium underline" @click="() => refresh()">Try again</button>
    </div>

    <div v-else-if="loading" class="mt-8 space-y-4">
      <div v-for="n in 3" :key="n" class="h-24 animate-pulse rounded-xl bg-stone-light" />
    </div>

    <div v-else-if="data" class="mt-8 space-y-4">
      <UsageMeter label="Storage" hint="Counted exactly from the files saved in the dashboard." :used="data.storage.bytes" :limit="data.limits.storageBytes" :format="formatBytes" />
      <p class="-mt-1 text-sm text-charcoal/60">{{ number(data.storage.files) }} file{{ data.storage.files === 1 ? '' : 's' }} stored.</p>

      <template v-if="data.operations">
        <UsageMeter label="Uploads and listings this month" hint="Resets each month." :used="data.operations.classA" :limit="data.limits.classA" :format="number" />
        <UsageMeter label="Views and downloads this month" hint="Every time a photo or video is loaded. Resets each month." :used="data.operations.classB" :limit="data.limits.classB" :format="number" />
        <p class="text-xs text-charcoal/50">
          {{ monthLabel }}. Cloudflare’s figures can lag by a few minutes.
          <template v-if="data.operations.cloudflareStorageBytes !== null">
            Cloudflare reports {{ formatBytes(data.operations.cloudflareStorageBytes) }} stored.
          </template>
        </p>
      </template>
      <p v-else class="rounded-lg border border-stone bg-white p-4 text-sm text-charcoal/70">
        Monthly uploads and views aren’t shown because the optional Cloudflare statistics token isn’t set up. Storage above is still exact.
      </p>

      <button type="button" class="rounded-md border border-stone bg-white px-3 py-2 text-sm font-medium text-charcoal/80 hover:border-charcoal/30" @click="() => refresh()">Refresh</button>
    </div>
  </div>
</template>
