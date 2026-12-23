<script setup lang="ts">
// Shared layout for the privacy and terms pages: a contents list beside plain, readable text.
// Each section's text goes in the slot named after its id, so the list and the headings always match.
defineProps<{ title: string; intro: string; updated: string; sections: { id: string; title: string }[] }>()
</script>

<template>
  <div>
    <PageHeader :title="title" :intro="intro" />
    <section class="pb-16 sm:pb-24">
      <Container class="grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-20">
        <nav aria-label="On this page" class="self-start border-y border-ink/10 py-6 lg:sticky lg:top-28 lg:border-0 lg:py-0">
          <p class="text-sm text-ink/60">Last updated {{ updated }}</p>
          <ul class="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-1">
            <li v-for="s in sections" :key="s.id">
              <NuxtLink :to="{ hash: `#${s.id}` }" class="link-underline inline-block py-0.5 text-ink/75 hover:text-ink">{{ s.title }}</NuxtLink>
            </li>
          </ul>
        </nav>

        <div class="legal max-w-[68ch] space-y-12">
          <section v-for="s in sections" :id="s.id" :key="s.id" class="scroll-mt-28" :aria-labelledby="`${s.id}-title`">
            <h2 :id="`${s.id}-title`" class="text-2xl leading-tight sm:text-3xl">{{ s.title }}</h2>
            <slot :name="s.id" />
          </section>
        </div>
      </Container>
    </section>
  </div>
</template>

<style scoped>
.legal :deep(p),
.legal :deep(li) { @apply leading-relaxed text-ink/80; }
.legal :deep(p),
.legal :deep(ul) { @apply mt-4; }
.legal :deep(ul) { @apply list-disc space-y-2.5 pl-5 marker:text-ember-deep; }
.legal :deep(strong) { @apply font-semibold text-ink; }
.legal :deep(a) { @apply font-medium text-ink underline decoration-ink/30 underline-offset-4 transition-colors hover:decoration-ink; }
</style>
