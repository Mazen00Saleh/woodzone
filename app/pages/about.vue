<script setup lang="ts">
const { data: company } = await useCompany()
const values = [
  { title: 'Precision', text: 'Close attention to architectural details that give every project a unique and luxurious character.' },
  { title: 'Quality', text: 'Work delivered according to high standards of quality and safety.' },
  { title: 'Timely delivery', text: 'Professional execution that ensures precision, quality, and timely delivery.' },
  { title: 'Durability', text: 'Elegant, durable woodwork that combines beauty, functionality, and craftsmanship.' }
]
useSeoMeta({ title: 'About | Wood Zone', description: company.value?.summary[0] })
</script>

<template>
  <div>
    <PageHeader title="About Wood Zone" :intro="company?.summary[0]" />

    <section class="py-10 sm:py-16">
      <Container class="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal class="space-y-5 text-lg leading-relaxed text-ink/75">
          <p>{{ company?.summary[1] }}</p>
          <p>{{ company?.summary[2] }}</p>
        </Reveal>
        <Reveal :delay="120">
          <img src="/images/projects/villa-8/2.jpg" alt="Wood Zone" loading="lazy" class="aspect-[4/3] w-full rounded-5xl object-cover shadow-[0_30px_80px_-30px_rgb(29_43_69/0.55)]" />
        </Reveal>
      </Container>
    </section>

    <section class="py-16 sm:py-24">
      <Container>
        <Reveal><SectionHeading title="Aesthetics, functionality and durability" /></Reveal>
        <Reveal :delay="80"><p class="mt-6 max-w-3xl text-lg leading-relaxed text-ink/75">{{ company?.commitment }}</p></Reveal>
        <div class="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Reveal v-for="(v, i) in values" :key="v.title" :delay="i * 70">
            <div class="glass glass-shine h-full rounded-4xl p-6">
              <h3 class="text-2xl">{{ v.title }}</h3>
              <p class="mt-3 leading-relaxed text-ink/65">{{ v.text }}</p>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>

    <section class="pb-8 pt-4 sm:pb-12">
      <Container>
        <Reveal>
          <p class="max-w-4xl font-display text-3xl leading-snug tracking-tight text-dusk sm:text-4xl">{{ company?.groupProfile }}</p>
        </Reveal>
      </Container>
    </section>
    <CtaBand />
  </div>
</template>
