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
        <ul class="mt-8 flex flex-wrap gap-2.5">
          <li v-for="v in values" :key="v" class="glass rounded-full px-4 py-2 text-sm font-medium text-ink/80">{{ v }}</li>
        </ul>
        <div class="mt-9"><BaseButton to="/about" variant="outline">About Wood Zone</BaseButton></div>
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
