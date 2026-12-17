<script setup lang="ts">
const { data: company } = await useCompany()
</script>

<template>
  <div class="space-y-3">
    <a :href="`tel:${company?.phone}`" class="glass glass-shine block rounded-3xl px-6 py-5 transition-transform duration-500 ease-out-expo hover:-translate-y-1">
      <span class="block text-sm text-ink/55">Phone</span>
      <span class="mt-0.5 block font-display text-2xl">{{ company?.phone }}</span>
    </a>
    <a :href="`mailto:${company?.email}`" class="glass glass-shine block rounded-3xl px-6 py-5 transition-transform duration-500 ease-out-expo hover:-translate-y-1">
      <span class="block text-sm text-ink/55">Email</span>
      <span class="mt-0.5 block break-all font-display text-2xl">{{ company?.email }}</span>
    </a>
    <a :href="company?.mapsLink" target="_blank" rel="noopener" class="glass glass-shine block rounded-3xl px-6 py-5 transition-transform duration-500 ease-out-expo hover:-translate-y-1">
      <span class="block text-sm text-ink/55">Location</span>
      <span class="mt-0.5 block font-display text-2xl">{{ company?.address }}</span>
      <span class="mt-1 block text-sm text-ink/55">Plus Code {{ company?.plusCode }}</span>
    </a>
    <p class="px-2 pt-2 text-sm text-ink/55">Wood Zone is part of {{ company?.group }}.</p>
  </div>
</template>
