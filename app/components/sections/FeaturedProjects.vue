<script setup lang="ts">
const { data: projects } = await usePublishedProjects({ limit: 4 })
</script>

<template>
  <!-- Hidden until at least one project is published. -->
  <section v-if="projects.length" class="py-16 sm:py-24">
    <Container>
      <div class="flex flex-wrap items-end justify-between gap-6">
        <Reveal>
          <SectionHeading title="Recent projects" />
        </Reveal>
        <BaseButton to="/projects" variant="outline">All projects</BaseButton>
      </div>
      <div class="mt-12 grid gap-6" :class="projectGridClass(projects.length)">
        <Reveal v-for="(p, i) in projects" :key="p.id" :delay="i * 80">
          <ProjectCard :project="p" :wide="projects.length === 1" />
        </Reveal>
      </div>
    </Container>
  </section>
</template>
