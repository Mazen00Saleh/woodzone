<script setup lang="ts">
const { data: company } = await useCompany()

// The photo drifts slower than the page, giving the hero depth as you scroll away from it.
const photo = ref<HTMLImageElement>()
onMounted(() => {
  let queued = false
  const update = () => {
    queued = false
    const y = window.scrollY
    if (photo.value && y < window.innerHeight * 1.3) photo.value.style.transform = `translate3d(0, ${y * 0.24}px, 0) scale(1.12)`
  }
  const onScroll = () => {
    if (!queued) {
      queued = true
      requestAnimationFrame(update)
    }
  }
  update()
  window.addEventListener('scroll', onScroll, { passive: true })
  onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
})
</script>

<template>
  <section class="relative isolate flex min-h-[100svh] items-end overflow-hidden rounded-b-4xl bg-dusk-deep sm:rounded-b-5xl">
    <!-- Local photo from the company profile (Villa 10). Washed with sky and ember so the glass has colour to refract. -->
    <img
      ref="photo"
      src="/images/projects/villa-10/1.jpg"
      alt="Wood Zone"
      class="absolute inset-0 -z-20 h-full w-full scale-[1.12] object-cover will-change-transform"
      fetchpriority="high"
    />
    <div class="absolute inset-0 -z-10 bg-gradient-to-t from-dusk-deep via-dusk/45 to-dusk/10" />
    <div class="absolute inset-0 -z-10 bg-gradient-to-tr from-sky-deep/35 via-transparent to-ember/40 mix-blend-soft-light" />

    <Container class="pb-8 pt-40 sm:pb-12">
      <h1 class="max-w-5xl text-[clamp(2.6rem,6.4vw,5.6rem)] leading-[0.97] !text-white">{{ company?.tagline }}</h1>

      <div class="glass-dark glass-shine mt-8 max-w-xl rounded-4xl p-6 sm:p-7">
        <p class="text-lg leading-relaxed text-white/90">
          Premium exterior woodwork solutions for villas, palaces and commercial buildings.
        </p>
        <div class="mt-6">
          <BaseButton to="/projects" variant="light">View projects</BaseButton>
        </div>
      </div>
    </Container>
  </section>
</template>
