<script setup lang="ts">
const route = useRoute()
const slug = computed(() => String(route.params.slug))
const { data: project, error } = await usePublishedProject(slug)

if (error.value) {
  throw createError({ statusCode: 503, statusMessage: 'Project could not be loaded', fatal: true })
}
if (!project.value) {
  throw createError({ statusCode: 404, statusMessage: 'Project not found', fatal: true })
}

const mediaUrl = useMediaUrl()
const media = computed(() => (project.value ? sortedMedia(project.value) : []))
const videos = computed(() => (project.value ? projectVideos(project.value) : []))
const cover = computed(() => (project.value ? projectCover(project.value) : undefined))
const hasPhotos = computed(() => media.value.some((m) => m.kind === 'image'))

// A project is usually one showcase video. With a video, the photo (if any) is only its poster;
// without one, the cover photo becomes the page header image. Every other part is optional.
const heroImage = computed(() => (videos.value.length ? undefined : cover.value))
const stillOf = (video: { storage_path: string }) => mediaUrl(videoStillPath(video.storage_path))
// The first video waits behind the cover photo if there is one, otherwise behind its own still.
const poster = computed(() => (cover.value ? mediaUrl(cover.value.storage_path) : videos.value[0] && stillOf(videos.value[0])))

const siteUrl = useSiteUrl()
usePageSeo(() => {
  const title = project.value?.title ?? ''
  const path = `/projects/${slug.value}`
  // Without a summary, still give each project a description of its own.
  const description =
    project.value?.summary ||
    `${title}: ${videos.value.length ? 'watch the video of' : 'see photos of'} this project by Wood Zone, specialists in interior and exterior woodwork in Jordan.`

  const schema: Record<string, unknown>[] = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Projects', item: siteUrl('/projects') },
        { '@type': 'ListItem', position: 2, name: title, item: siteUrl(path) }
      ]
    }
  ]
  const video = videos.value[0]
  if (video && poster.value) {
    schema.push({
      '@type': 'VideoObject',
      name: title,
      description,
      thumbnailUrl: [poster.value],
      uploadDate: video.created_at,
      contentUrl: mediaUrl(video.storage_path)
    })
  }
  return { title: `${title} | Wood Zone`, description, path, image: poster.value, schema }
})
</script>

<template>
  <div v-if="project">
    <!-- Title band: compact when there is a video to show, a full image header only for photo-only projects -->
    <section
      class="relative isolate overflow-hidden rounded-b-4xl bg-gradient-to-br from-dusk-deep via-dusk to-walnut sm:rounded-b-5xl"
      :class="heroImage ? 'flex min-h-[60vh] items-end' : videos.length ? 'pb-28 pt-32 sm:pb-36 sm:pt-44' : 'pb-16 pt-32 sm:pb-24 sm:pt-44'"
    >
      <img
        v-if="heroImage"
        :src="mediaUrl(heroImage.storage_path)"
        :alt="PHOTO_ALT"
        fetchpriority="high"
        class="absolute inset-0 -z-20 h-full w-full object-cover"
      />
      <div v-if="heroImage" class="absolute inset-0 -z-10 bg-gradient-to-t from-dusk-deep/90 via-dusk/30 to-transparent" />
      <div class="absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-ember/30 blur-3xl" aria-hidden="true" />
      <div class="absolute -bottom-32 left-0 -z-10 h-72 w-96 rounded-full bg-sky-deep/25 blur-3xl" aria-hidden="true" />
      <Container :class="heroImage ? 'pb-12 sm:pb-16' : ''">
        <NuxtLink to="/projects" class="glass-dark inline-flex rounded-full px-4 py-2 text-sm text-white">All projects</NuxtLink>
        <h1 class="mt-6 max-w-4xl text-5xl leading-[0.98] !text-white sm:text-7xl">{{ project.title }}</h1>
        <p v-if="project.summary" class="mt-5 max-w-2xl text-lg leading-relaxed text-white/80">{{ project.summary }}</p>
      </Container>
    </section>

    <!-- The showcase video(s), overlapping the title band -->
    <section v-if="videos.length" class="relative z-10 -mt-16 pb-12 sm:-mt-24 sm:pb-16">
      <Container>
        <div class="mx-auto max-w-5xl space-y-6">
          <video
            v-for="(v, i) in videos"
            :key="v.id"
            controls
            playsinline
            preload="none"
            :poster="i === 0 ? poster : stillOf(v)"
            class="aspect-video w-full rounded-4xl bg-ink object-contain shadow-[0_40px_90px_-30px_rgb(16_26_46/0.7)]"
            :aria-label="`${project.title}, video${videos.length > 1 ? ` ${i + 1}` : ''}`"
          >
            <!-- Nothing is downloaded until someone presses play (preload="none"); the poster shows meanwhile. -->
            <source :src="mediaUrl(v.storage_path)" :type="v.mime_type" />
            Your browser cannot play this video.
          </video>
        </div>
      </Container>
    </section>

    <section v-if="hasPhotos" class="pb-16 sm:pb-24" :class="{ 'pt-14 sm:pt-20': !videos.length }">
      <Container>
        <ProjectMediaGallery :media="media" :title="project.title" />
      </Container>
    </section>

    <section class="pb-16">
      <Container>
        <div class="glass glass-shine flex flex-wrap items-center justify-between gap-6 rounded-4xl px-7 py-7 sm:px-10">
          <p class="font-display text-2xl sm:text-3xl">Planning something similar?</p>
          <BaseButton to="/contact">Discuss your project</BaseButton>
        </div>
      </Container>
    </section>
  </div>
</template>
