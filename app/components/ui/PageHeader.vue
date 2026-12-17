<script setup lang="ts">
defineProps<{ eyebrow?: string; title: string; intro?: string }>()
</script>

<template>
  <section class="pb-10 pt-32 sm:pb-14 sm:pt-44">
    <Container>
      <p v-if="eyebrow" class="eyebrow mb-4">{{ eyebrow }}</p>
      <h1 class="max-w-4xl text-5xl leading-[0.98] sm:text-7xl">{{ title }}</h1>
      <p v-if="intro" class="mt-6 max-w-xl text-lg leading-relaxed text-ink/70">{{ intro }}</p>
    </Container>
  </section>
</template>
