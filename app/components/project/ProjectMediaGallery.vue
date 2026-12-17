<script setup lang="ts">
import type { ProjectMediaRecord } from '~/types/models'

const props = defineProps<{ media: ProjectMediaRecord[]; title: string }>()
const mediaUrl = useMediaUrl()

const images = computed(() => props.media.filter((m) => m.kind === 'image'))

// Lightbox (images only), using the native <dialog> element.
const dialog = ref<HTMLDialogElement>()
const current = ref(0)
const currentImage = computed(() => images.value[current.value])
const open = (i: number) => {
  current.value = i
  dialog.value?.showModal()
}
const step = (d: number) => (current.value = (current.value + d + images.value.length) % images.value.length)
const onBackdrop = (e: MouseEvent) => {
  if (e.target === dialog.value) dialog.value?.close()
}
</script>

<template>
  <div>
    <div v-if="images.length">
      <h2 class="mb-6 text-3xl">Photos</h2>
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <button
          v-for="(img, i) in images"
          :key="img.id"
          type="button"
          class="group relative overflow-hidden rounded-3xl bg-limestone-deep"
          :aria-label="`Enlarge photo ${i + 1}`"
          @click="open(i)"
        >
          <img
            :src="mediaUrl(img.storage_path)"
            :alt="PHOTO_ALT"
            :width="img.width ?? undefined"
            :height="img.height ?? undefined"
            loading="lazy"
            class="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <span class="glass-dark absolute bottom-3 right-3 rounded-full px-3.5 py-1.5 text-xs font-medium text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">Enlarge</span>
        </button>
      </div>
    </div>

    <dialog
      ref="dialog"
      data-lenis-prevent
      class="m-auto max-h-[92vh] max-w-[94vw] bg-transparent p-0 backdrop:bg-dusk-deep/85 backdrop:backdrop-blur-sm"
      @click="onBackdrop"
      @keydown.left="step(-1)"
      @keydown.right="step(1)"
    >
      <div v-if="currentImage" class="relative">
        <img
          :src="mediaUrl(currentImage.storage_path)"
          :alt="PHOTO_ALT"
          class="max-h-[88vh] max-w-[94vw] rounded-3xl object-contain"
        />
        <button
          type="button"
          class="glass-strong absolute right-3 top-3 rounded-full px-4 py-2 text-sm font-medium text-ink"
          @click="dialog?.close()"
        >
          Close
        </button>
        <template v-if="images.length > 1">
          <button type="button" aria-label="Previous image" class="glass-strong absolute left-3 top-1/2 grid h-10 w-10 place-items-center rounded-full text-ink" @click="step(-1)">‹</button>
          <button type="button" aria-label="Next image" class="glass-strong absolute right-3 top-1/2 grid h-10 w-10 place-items-center rounded-full text-ink" @click="step(1)">›</button>
        </template>
      </div>
    </dialog>
  </div>
</template>
