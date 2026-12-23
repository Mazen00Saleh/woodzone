<script setup lang="ts">
const { data: projects, error } = await usePublishedProjects()

usePageSeo({
  title: 'Projects | Wood Zone',
  description: 'See villas and other projects with interior and exterior woodwork designed, manufactured and installed by Wood Zone in Jordan.',
  path: '/projects'
})
</script>

<template>
  <div>
    <PageHeader title="Projects" intro="Interior and exterior woodwork designed, manufactured and installed by Wood Zone." />
    <section class="pb-16 sm:pb-24">
      <Container>
        <p v-if="error" class="text-ink/70">Projects could not be loaded right now. Please try again shortly.</p>
        <p v-else-if="!projects.length" class="text-ink/70">Projects will appear here soon.</p>
        <div v-else class="grid gap-6" :class="projectGridClass(projects.length)">
          <Reveal v-for="(p, i) in projects" :key="p.id" :delay="(i % 3) * 80">
            <ProjectCard :project="p" :wide="projects.length === 1" />
          </Reveal>
        </div>
      </Container>
    </section>
    <CtaBand />
  </div>
</template>
