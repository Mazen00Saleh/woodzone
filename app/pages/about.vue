<script setup lang="ts">
const { data: company } = await useCompany()

// Wording follows the company profile.
const offer = [
  { title: 'Exterior woodwork', text: 'Premium solutions for villas, palaces and commercial buildings.' },
  { title: 'Laboratories', text: 'Design, manufacturing and installation of school and medical laboratories.' },
  { title: 'Interiors and partitions', text: 'Toilet cubicle partitions, customized interior woodwork and fit-out solutions.' }
]
const values = [
  { title: 'Precision', text: 'Close attention to the architectural details that give every project its character.' },
  { title: 'Quality', text: 'Work delivered to high standards of quality and safety.' },
  { title: 'Timely delivery', text: 'Professional execution that keeps projects on schedule.' },
  { title: 'Durability', text: 'Woodwork built to last, combining beauty, function and craftsmanship.' }
]
const groupFields = ['Real estate development and construction', 'Professional services', 'Capital investments']

usePageSeo({
  title: 'About | Wood Zone',
  description:
    'Wood Zone is a Jordanian woodworking company, part of AL Hammam Group in Amman. We design, make and install woodwork, laboratories and partitions.',
  path: '/about'
})
</script>

<template>
  <div>
    <PageHeader title="About Wood Zone" :intro="company?.summary[0]" />

    <!-- What we make -->
    <section class="py-10 sm:py-16">
      <Container class="grid items-center gap-12 lg:grid-cols-[0.9fr_1fr] lg:gap-20">
        <Reveal class="relative">
          <img
            src="/images/projects/villa-8/2.jpg"
            alt="Wood Zone"
            loading="lazy"
            class="aspect-[4/5] w-full rounded-5xl object-cover shadow-[0_30px_80px_-30px_rgb(29_43_69/0.55)]"
          />
        </Reveal>

        <Reveal :delay="120">
          <SectionHeading eyebrow="What we make" title="Woodwork designed around the building" />
          <p class="mt-6 max-w-xl text-lg leading-relaxed text-ink/75">{{ company?.summary[1] }}</p>
          <ul class="mt-9 divide-y divide-ink/10 border-y border-ink/10">
            <li v-for="o in offer" :key="o.title" class="grid gap-1 py-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
              <h3 class="font-display text-xl">{{ o.title }}</h3>
              <p class="leading-relaxed text-ink/65">{{ o.text }}</p>
            </li>
          </ul>
        </Reveal>
      </Container>
    </section>

    <!-- Commitment and values -->
    <section class="py-10 sm:py-16">
      <Container>
        <div class="overflow-hidden rounded-5xl bg-gradient-to-br from-dusk to-dusk-deep p-8 text-white sm:p-14">
          <div class="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
            <Reveal>
              <SectionHeading eyebrow="Our commitment" title="Aesthetics, functionality and durability" light />
              <p class="mt-6 max-w-md leading-relaxed text-white/75">{{ company?.commitment }}</p>
            </Reveal>
            <div class="grid gap-3 sm:grid-cols-2">
              <Reveal v-for="(v, i) in values" :key="v.title" :delay="i * 70">
                <div class="glass-dark glass-shine h-full rounded-3xl p-6">
                  <p class="text-sm font-medium text-ember">0{{ i + 1 }}</p>
                  <h3 class="mt-3 text-2xl !text-white">{{ v.title }}</h3>
                  <p class="mt-2 text-sm leading-relaxed text-white/70">{{ v.text }}</p>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </Container>
    </section>

    <!-- The group -->
    <section class="py-10 sm:py-16">
      <Container class="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <Reveal>
          <SectionHeading eyebrow="Our group" title="Part of AL Hammam Group" />
          <p class="mt-5 text-ink/60">Amman, Jordan</p>
        </Reveal>
        <Reveal :delay="100">
          <p class="text-lg leading-relaxed text-ink/75">{{ company?.groupProfile }}</p>
          <ul class="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-ink/65">
            <li v-for="f in groupFields" :key="f" class="flex items-center gap-2">
              <span class="h-1.5 w-1.5 rounded-full bg-ember" aria-hidden="true" />{{ f }}
            </li>
          </ul>
        </Reveal>
      </Container>
    </section>

    <CtaBand />
  </div>
</template>
