<script setup lang="ts">
usePageSeo({
  title: 'Contact | Wood Zone',
  description: 'Speak with the Wood Zone team in Amman, Jordan about your woodwork project. Call, email or send us a message.',
  path: '/contact'
})
</script>

<template>
  <div>
    <PageHeader title="Contact" intro="Speak with the Wood Zone team about your project." />
    <section class="pb-16 sm:pb-24">
      <Container class="grid grid-cols-1 gap-8 lg:grid-cols-[1.5fr_1fr] lg:gap-12">
        <Reveal><div class="glass glass-shine rounded-5xl p-6 sm:p-9"><ContactForm /></div></Reveal>
        <Reveal :delay="120"><ContactInfo /></Reveal>
      </Container>
      <Container class="mt-8 lg:mt-12">
        <Reveal><LocationMap /></Reveal>
      </Container>
    </section>
  </div>
</template>
