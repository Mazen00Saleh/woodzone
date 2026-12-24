<script setup lang="ts">
import type { ProjectWithMedia } from '~/types/models'

const props = defineProps<{ project: ProjectWithMedia; wide?: boolean }>()
const mediaUrl = useMediaUrl()
const cover = computed(() => projectCover(props.project))
// Projects are mostly a single video: with no photo, the card shows the video's still picture.
// Only if that picture is missing does it load part of the video itself.
const video = computed(() => (cover.value ? undefined : projectVideos(props.project)[0]))
const stillImage = ref<HTMLImageElement>()
const stillMissing = ref(false)
onMounted(() => {
  // The picture may have failed before the page became interactive.
  if (stillImage.value?.complete && !stillImage.value.naturalWidth) stillMissing.value = true
})
const hasVideo = computed(() => projectVideos(props.project).length > 0)
</script>

<template>
  <NuxtLink :to="`/projects/${project.slug}`" class="group relative isolate block overflow-hidden rounded-4xl bg-dusk-deep shadow-[0_24px_60px_-30px_rgb(16_26_46/0.7)] transition-transform duration-700 ease-out-expo hover:-translate-y-1.5" :class="wide ? 'aspect-[4/3] sm:aspect-[16/9]' : 'aspect-[4/5]'">
    <!-- Media layer: clipped on its own so the rounded corners hold while the image or video is scaling/compositing. -->
    <div class="absolute inset-0 -z-10 overflow-hidden rounded-4xl [clip-path:inset(0_round_2rem)] [transform:translateZ(0)]">
      <img
        v-if="cover"
        :src="mediaUrl(cover.storage_path)"
        :alt="PHOTO_ALT"
        loading="lazy"
        class="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out-expo group-hover:scale-105"
      />
      <img
        v-else-if="video && !stillMissing"
        ref="stillImage"
        :src="mediaUrl(videoStillPath(video.storage_path))"
        :alt="PHOTO_ALT"
        loading="lazy"
        class="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out-expo group-hover:scale-105"
        @error="stillMissing = true"
      />
      <video
        v-else-if="video"
        :src="`${mediaUrl(video.storage_path)}#t=0.5`"
        preload="metadata"
        muted
        playsinline
        tabindex="-1"
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out-expo group-hover:scale-105"
      />
      <div v-else class="absolute inset-0 bg-gradient-to-br from-dusk via-dusk-deep to-walnut" />

      <div class="absolute inset-0 bg-gradient-to-t from-dusk-deep/55 via-transparent to-transparent" />
    </div>

    <span v-if="hasVideo" class="glass-dark absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-white">
      <svg width="9" height="9" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true"><path d="M2 1l7 4-7 4z" /></svg>
      Video
    </span>

    <div class="glass-dark glass-shine absolute inset-x-3 bottom-3 rounded-3xl px-5 py-4 text-white">
      <h3 class="text-xl !text-white sm:text-2xl">{{ project.title }}</h3>
      <p v-if="project.summary" class="mt-1 line-clamp-2 text-sm leading-relaxed text-white/75">{{ project.summary }}</p>
    </div>
  </NuxtLink>
</template>
