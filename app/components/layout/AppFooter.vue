<script setup lang="ts">
import { legalNav, mainNav } from '~/data/navigation'

const { data: company } = await useCompany()
</script>

<template>
  <footer class="p-3 sm:p-4">
    <div class="relative isolate overflow-hidden rounded-4xl bg-gradient-to-br from-dusk-deep via-dusk to-walnut text-white sm:rounded-5xl">
      <div class="absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-ember/30 blur-3xl" aria-hidden="true" />
      <div class="absolute -bottom-32 left-10 -z-10 h-72 w-96 rounded-full bg-sky-deep/25 blur-3xl" aria-hidden="true" />

      <div class="grid gap-10 px-7 py-12 sm:px-12 sm:py-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <img src="/images/logo/logo-light.png" alt="Wood Zone" class="h-14 w-auto" width="800" height="362" />
          <p class="mt-6 max-w-sm leading-relaxed text-white/70">{{ company?.tagline }}</p>
        </div>
        <div>
          <p class="text-sm font-medium text-white/50">Pages</p>
          <ul class="mt-4 space-y-2.5">
            <li v-for="item in mainNav" :key="item.to"><NuxtLink :to="item.to" class="link-underline text-white/90 hover:text-white">{{ item.label }}</NuxtLink></li>
          </ul>
        </div>
        <div>
          <p class="text-sm font-medium text-white/50">Contact</p>
          <ul class="mt-4 space-y-2.5">
            <li><a :href="`tel:${company?.phone}`" class="link-underline text-white/90 hover:text-white">{{ company?.phone }}</a></li>
            <li><a :href="`mailto:${company?.email}`" class="link-underline text-white/90 hover:text-white">{{ company?.email }}</a></li>
            <li><a :href="company?.mapsLink" target="_blank" rel="noopener" class="link-underline text-white/90 hover:text-white">{{ company?.address }}</a></li>
            <li class="pt-1 text-sm text-white/50">Part of {{ company?.group }}</li>
          </ul>
        </div>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-white/10 px-7 py-5 text-sm sm:px-12">
        <p class="text-white/45">© {{ new Date().getFullYear() }} {{ company?.name }}</p>
        <ul class="flex flex-wrap gap-x-6 gap-y-2">
          <li v-for="item in legalNav" :key="item.to"><NuxtLink :to="item.to" class="link-underline text-white/70 hover:text-white">{{ item.label }}</NuxtLink></li>
        </ul>
      </div>
    </div>
  </footer>
</template>
