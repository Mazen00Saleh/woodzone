<script setup lang="ts">
const { data: company } = await useCompany()

// From the profile's commitment statement.
const values = ['Precision', 'Quality', 'Timely delivery', 'Durability']
</script>

<template>
  <section class="py-20 sm:py-28">
    <Container class="grid items-center gap-12 lg:grid-cols-[1fr_0.9fr] lg:gap-20">
      <Reveal>
        <SectionHeading title="Craftsmanship shaped by architectural detail" />
        <div class="mt-8 max-w-xl space-y-5 text-lg leading-relaxed text-ink/75">
          <p>{{ company?.summary[0] }}</p>
          <p>{{ company?.summary[1] }}</p>
        </div>
        <!-- Values are quiet labels (not buttons), so the one real action below stands apart from them. -->
        <ul class="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-ink/60">
          <li v-for="v in values" :key="v" class="flex items-center gap-2">
            <span class="h-1.5 w-1.5 rounded-full bg-ember" aria-hidden="true" />{{ v }}
          </li>
        </ul>
        <div class="mt-12">
          <BaseButton to="/about">
            About Wood Zone
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </BaseButton>
        </div>
      </Reveal>

      <Reveal :delay="150" class="relative">
        <img
          src="/images/projects/villa-4/2.jpg"
          alt="Wood Zone"
          loading="lazy"
          class="aspect-[4/5] w-full rounded-5xl object-cover shadow-[0_30px_80px_-30px_rgb(29_43_69/0.55)]"
        />
        <div class="glass-dark glass-shine absolute -left-3 bottom-8 rounded-3xl px-5 py-3.5 text-white sm:-left-8">
          <p class="font-display text-xl">Villas, palaces, commercial buildings</p>
        </div>
      </Reveal>
    </Container>
  </section>
</template>
