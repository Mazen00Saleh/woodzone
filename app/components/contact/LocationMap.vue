<script setup lang="ts">
const { data: company } = await useCompany()
</script>

<template>
  <div class="glass glass-shine overflow-hidden rounded-5xl p-3 sm:p-4">
    <div class="relative aspect-[4/3] overflow-hidden rounded-4xl bg-limestone-deep sm:aspect-[21/9]">
      <!-- Google's embedded map (no key needed). Loads only when scrolled near. -->
      <iframe
        :src="company?.mapsEmbed"
        title="Wood Zone location on Google Maps"
        loading="lazy"
        referrerpolicy="no-referrer-when-downgrade"
        allowfullscreen
        class="absolute inset-0 h-full w-full border-0"
      />
    </div>
    <div class="flex flex-wrap items-center justify-between gap-4 px-3 pb-2 pt-4 sm:px-4">
      <div>
        <p class="font-display text-xl sm:text-2xl">{{ company?.address }}</p>
        <p class="mt-0.5 text-sm text-ink/55">Plus Code {{ company?.plusCode }}</p>
      </div>
      <BaseButton :to="company?.mapsLink" variant="primary" target="_blank" rel="noopener">Open in Google Maps</BaseButton>
    </div>
  </div>
</template>
