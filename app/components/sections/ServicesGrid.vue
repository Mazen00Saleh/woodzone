<script setup lang="ts">
const { data: services } = await useServices()

// A bento layout: the first service is the large image tile, the rest are glass tiles.
const spans = ['md:col-span-4 md:row-span-2', 'md:col-span-2', 'md:col-span-2', 'md:col-span-3', 'md:col-span-3']
</script>

<template>
  <section class="py-16 sm:py-24">
    <Container>
      <Reveal>
        <SectionHeading title="Woodwork for homes, institutions and landmarks" />
      </Reveal>

      <div class="mt-12 grid gap-4 md:grid-cols-6">
        <Reveal v-for="(s, i) in services" :key="s.slug" :delay="i * 60" :class="spans[i] ?? 'md:col-span-3'">
          <div
            class="relative isolate flex h-full min-h-[14rem] flex-col justify-end overflow-hidden rounded-4xl p-6"
            :class="s.image ? 'min-h-[22rem] bg-dusk-deep text-white md:min-h-[26rem]' : 'glass glass-shine'"
          >
            <template v-if="s.image">
              <img :src="s.image" alt="Wood Zone" loading="lazy" class="absolute inset-0 -z-10 h-full w-full object-cover" />
              <div class="absolute inset-0 -z-10 bg-gradient-to-t from-dusk-deep/90 via-dusk/20 to-transparent" />
              <div class="glass-dark glass-shine rounded-3xl p-5">
                <h3 class="text-2xl !text-white sm:text-3xl">{{ s.title }}</h3>
                <p class="mt-2 max-w-md text-white/80">{{ s.summary }}</p>
              </div>
            </template>
            <template v-else>
              <h3 class="text-xl sm:text-2xl">{{ s.title }}</h3>
              <p class="mt-2 text-ink/65">{{ s.summary }}</p>
            </template>
          </div>
        </Reveal>
      </div>
    </Container>
  </section>
</template>
