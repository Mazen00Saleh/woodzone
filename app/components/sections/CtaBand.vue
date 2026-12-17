<script setup lang="ts">
const { data: company } = await useCompany()
</script>

<template>
  <section class="px-3 py-12 sm:px-4 sm:py-16">
    <div class="relative isolate mx-auto max-w-7xl overflow-hidden rounded-4xl bg-gradient-to-br from-sky-deep via-sky to-ember p-7 sm:rounded-5xl sm:p-14">
      <div class="absolute -right-20 -top-20 -z-10 h-72 w-72 rounded-full bg-white/40 blur-3xl" aria-hidden="true" />

      <div class="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <h2 class="max-w-md text-4xl leading-[1.05] sm:text-5xl">Planning a woodwork project?</h2>
          <p class="mt-5 max-w-sm text-lg leading-relaxed text-ink/75">Tell us about your villa, building or fit-out and the Wood Zone team will get back to you.</p>
        </Reveal>

        <Reveal :delay="120">
          <ul class="space-y-3">
            <li>
              <a :href="`tel:${company?.phone}`" class="glass glass-shine group flex items-center justify-between gap-6 rounded-3xl px-6 py-5 transition-transform duration-500 ease-out-expo hover:-translate-y-1">
                <span><span class="block text-sm text-ink/55">Call us</span><span class="mt-0.5 block font-display text-xl sm:text-2xl">{{ company?.phone }}</span></span>
              </a>
            </li>
            <li>
              <a :href="`mailto:${company?.email}`" class="glass glass-shine group flex items-center justify-between gap-6 rounded-3xl px-6 py-5 transition-transform duration-500 ease-out-expo hover:-translate-y-1">
                <span><span class="block text-sm text-ink/55">Email us</span><span class="mt-0.5 block break-all font-display text-xl sm:text-2xl">{{ company?.email }}</span></span>
              </a>
            </li>
            <li>
              <NuxtLink to="/contact" class="glass glass-shine group flex items-center justify-between gap-6 rounded-3xl px-6 py-5 transition-transform duration-500 ease-out-expo hover:-translate-y-1">
                <span><span class="block text-sm text-ink/55">Online</span><span class="mt-0.5 block font-display text-xl sm:text-2xl">Send us the details</span></span>
              </NuxtLink>
            </li>
          </ul>
        </Reveal>
      </div>
    </div>
  </section>
</template>
