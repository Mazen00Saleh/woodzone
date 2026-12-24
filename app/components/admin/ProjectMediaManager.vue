<script setup lang="ts">
import type { ProjectMediaRecord } from '~/types/models'

const props = defineProps<{ projectId: string; media: ProjectMediaRecord[]; coverId: string | null }>()
const emit = defineEmits<{ 'update:uploading': [value: boolean]; 'batch-done': [result: { failed: number }] }>()

const { videos, photos, effectiveCoverId, uploads, uploading, errorMessage, addFiles, dismissUpload, remove, setCover, reorderPhotos } =
  useProjectMedia(props.projectId, props.media, props.coverId)
const mediaUrl = useMediaUrl()

watch(uploading, (v) => emit('update:uploading', v), { immediate: true })

// Files chosen on the New project page start uploading as soon as this project opens.
const handoff = usePendingUploads()
onMounted(async () => {
  const queued = handoff.value
  if (queued && queued.projectId === props.projectId) {
    handoff.value = null
    const hasVideo = queued.files.some((f) => f.type.startsWith('video/'))
    emit('batch-done', await addFiles(queued.files, { replaceVideo: hasVideo }))
  }
})

const videoInput = ref<HTMLInputElement>()
const photoInput = ref<HTMLInputElement>()
const videoDrop = ref(false)
const photoDrop = ref(false)
const pick = (e: Event, replaceVideo: boolean) => {
  const input = e.target as HTMLInputElement
  if (input.files?.length) addFiles([...input.files], { replaceVideo })
  input.value = ''
}
const drop = (e: DragEvent, replaceVideo: boolean) => {
  videoDrop.value = photoDrop.value = false
  if (e.dataTransfer?.files?.length) addFiles([...e.dataTransfer.files], { replaceVideo })
}

// Photos: select one to edit it; drag to reorder
const selectedId = ref<string | null>(null)
const selectedIndex = computed(() => photos.value.findIndex((p) => p.id === selectedId.value))
const selected = computed(() => (selectedIndex.value >= 0 ? photos.value[selectedIndex.value] : undefined))
const dragIndex = ref<number | null>(null)
const overIndex = ref<number | null>(null)
function onPhotoDrop(to: number) {
  if (dragIndex.value !== null) reorderPhotos(dragIndex.value, to)
  dragIndex.value = overIndex.value = null
}

// Delete confirmation (shared by the video and photos)
const confirm = ref<{ open: () => void; close: () => void }>()
const toDelete = ref<ProjectMediaRecord | null>(null)
const deleting = ref(false)
const notice = ref('')
function askDelete(item: ProjectMediaRecord) {
  toDelete.value = item
  confirm.value?.open()
}
async function doDelete() {
  if (!toDelete.value) return
  deleting.value = true
  notice.value = ''
  try {
    const wasSelected = toDelete.value.id === selectedId.value
    const { fileRemoved } = await remove(toDelete.value)
    if (wasSelected) selectedId.value = null
    if (!fileRemoved) notice.value = 'The item was removed, but its stored file could not be deleted. It is no longer visible to visitors.'
  } catch {
    /* the composable shows the error */
  } finally {
    deleting.value = false
    confirm.value?.close()
    toDelete.value = null
  }
}

const smallBtn = 'rounded-md border border-stone bg-white px-2.5 py-1.5 text-xs font-medium text-charcoal/80 transition-colors hover:border-charcoal/30 disabled:cursor-not-allowed disabled:opacity-40'
</script>

<template>
  <div class="space-y-5">
    <!-- Video -->
    <div>
      <h3 class="text-sm font-semibold">Video</h3>
      <div v-if="videos.length" class="mt-2 space-y-2">
        <div v-for="v in videos" :key="v.id" class="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-stone bg-white p-2">
          <video :src="mediaUrl(v.storage_path)" :poster="mediaUrl(videoStillPath(v.storage_path))" preload="none" muted playsinline class="aspect-video w-32 shrink-0 rounded bg-charcoal object-cover" />
          <div class="min-w-0 flex-1 basis-24 text-xs text-charcoal/60">
            <p class="font-medium text-charcoal/80">Project video</p>
            <p>{{ v.size_bytes ? formatBytes(v.size_bytes) : 'Video' }}</p>
          </div>
          <div class="flex shrink-0 gap-2">
            <button type="button" :class="smallBtn" @click="videoInput?.click()">Replace</button>
            <button type="button" class="rounded-md px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50" @click="askDelete(v)">Remove</button>
          </div>
        </div>
      </div>
      <div
        v-else
        class="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed px-4 py-3 transition-colors"
        :class="videoDrop ? 'border-wood bg-wood/5' : 'border-stone bg-[#faf9f7]'"
        @dragover.prevent="videoDrop = true"
        @dragleave.prevent="videoDrop = false"
        @drop.prevent="drop($event, true)"
      >
        <p class="text-sm text-charcoal/60">Drag the project video here or</p>
        <button type="button" class="rounded-md bg-wood px-3 py-1.5 text-sm font-medium text-white hover:bg-wood-light" @click="videoInput?.click()">Choose video</button>
      </div>
      <input ref="videoInput" type="file" class="sr-only" tabindex="-1" :accept="VIDEO_TYPES.join(',')" @change="pick($event, true)" />
      <p class="mt-1.5 text-[11px] text-charcoal/45">Any common video format (MP4, MOV, WebM), up to 500 MB. It is converted to MP4 so it plays everywhere, and made smaller if it is over 50 MB. Replacing keeps the old video until the new one has uploaded.</p>
    </div>

    <!-- Photos -->
    <div>
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-sm font-semibold">Photos <span class="font-normal text-charcoal/45">(optional)</span></h3>
        <button type="button" :class="smallBtn" @click="photoInput?.click()">Add photos</button>
        <input ref="photoInput" type="file" multiple class="sr-only" tabindex="-1" :accept="IMAGE_TYPES.join(',')" @change="pick($event, false)" />
      </div>

      <div
        v-if="photos.length"
        class="mt-2 grid grid-cols-4 gap-2 rounded-lg transition-colors sm:grid-cols-5"
        :class="photoDrop ? 'bg-wood/5 ring-2 ring-wood/30' : ''"
        @dragover.prevent="photoDrop = true"
        @dragleave.prevent="photoDrop = false"
        @drop.prevent="drop($event, false)"
      >
        <button
          v-for="(p, i) in photos"
          :key="p.id"
          type="button"
          class="relative aspect-square overflow-hidden rounded-md bg-stone-light ring-offset-1 transition"
          :class="[selectedId === p.id ? 'ring-2 ring-wood' : 'hover:opacity-90', overIndex === i && dragIndex !== null && dragIndex !== i ? 'ring-2 ring-wood/50' : '', dragIndex === i ? 'opacity-40' : '']"
          :aria-label="`Photo ${i + 1}${effectiveCoverId === p.id ? ' (cover)' : ''}. Select to edit`"
          :aria-pressed="selectedId === p.id"
          draggable="true"
          @click="selectedId = selectedId === p.id ? null : p.id"
          @dragstart="dragIndex = i"
          @dragend="dragIndex = overIndex = null"
          @dragover.prevent="overIndex = i"
          @drop.prevent.stop="onPhotoDrop(i)"
        >
          <img :src="mediaUrl(p.storage_path)" :alt="PHOTO_ALT" loading="lazy" draggable="false" class="h-full w-full object-cover" />
          <span v-if="effectiveCoverId === p.id" class="absolute left-1 top-1 rounded bg-wood px-1.5 py-0.5 text-[10px] font-medium text-white">Cover</span>
        </button>
      </div>
      <div
        v-else
        class="mt-2 rounded-lg border border-dashed px-4 py-3 text-sm text-charcoal/55 transition-colors"
        :class="photoDrop ? 'border-wood bg-wood/5' : 'border-stone bg-[#faf9f7]'"
        @dragover.prevent="photoDrop = true"
        @dragleave.prevent="photoDrop = false"
        @drop.prevent="drop($event, false)"
      >
        No photos. Projects work fine with just a video; drop photos here if you want a gallery.
      </div>

      <!-- Toolbar for the selected photo -->
      <div v-if="selected" class="mt-2 rounded-lg border border-stone bg-[#faf9f7] p-3">
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" :class="smallBtn" :disabled="effectiveCoverId === selected.id" @click="setCover(selected)">{{ effectiveCoverId === selected.id ? 'Is the cover' : 'Set as cover' }}</button>
          <button type="button" :class="smallBtn" :disabled="selectedIndex === 0" @click="reorderPhotos(selectedIndex, selectedIndex - 1)">← Earlier</button>
          <button type="button" :class="smallBtn" :disabled="selectedIndex === photos.length - 1" @click="reorderPhotos(selectedIndex, selectedIndex + 1)">Later →</button>
          <button type="button" class="ml-auto rounded-md px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50" @click="askDelete(selected)">Remove</button>
        </div>
      </div>
      <p v-else-if="photos.length > 1" class="mt-1.5 text-[11px] text-charcoal/45">Click a photo to edit it. Drag photos to change their order.</p>
      <p class="mt-1.5 text-[11px] text-charcoal/45">JPEG, PNG, WebP or AVIF.</p>
    </div>

    <!-- Upload progress -->
    <ul v-if="uploads.length" class="space-y-1.5" aria-live="polite">
      <li v-for="u in uploads" :key="u.id" class="rounded-lg border border-stone bg-white px-3 py-2 text-xs">
        <div class="flex items-center justify-between gap-3">
          <span class="truncate font-medium">{{ u.name }}</span>
          <span v-if="u.status === 'error'" class="flex shrink-0 items-center gap-2">
            <span class="text-red-700">Failed</span>
            <button type="button" class="text-charcoal/60 underline" @click="dismissUpload(u.id)">Dismiss</button>
          </span>
          <span v-else-if="u.status === 'done'" class="shrink-0 text-emerald-700">Uploaded</span>
          <span v-else class="shrink-0 tabular-nums text-charcoal/60">{{ u.status === 'preparing' ? 'Preparing…' : u.status === 'converting' ? `Converting ${Math.round(u.progress * 100)}%` : u.status === 'saving' ? 'Saving…' : `${Math.round(u.progress * 100)}%` }}</span>
        </div>
        <div v-if="u.status === 'uploading' || u.status === 'converting' || u.status === 'preparing' || u.status === 'saving'" class="mt-1.5 h-1.5 overflow-hidden rounded-full bg-stone-light" role="progressbar" :aria-valuenow="Math.round(u.progress * 100)" aria-valuemin="0" aria-valuemax="100">
          <div class="h-full rounded-full bg-wood transition-[width] duration-200" :style="{ width: `${u.status === 'preparing' ? 4 : Math.round(u.progress * 100)}%` }" />
        </div>
        <p v-if="u.message" class="mt-1.5 text-red-700">{{ u.message }}</p>
      </li>
    </ul>

    <p v-if="errorMessage" class="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{{ errorMessage }}</p>
    <p v-if="notice" class="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900" role="status">{{ notice }}</p>

    <ConfirmDialog
      ref="confirm"
      :title="toDelete?.kind === 'video' ? 'Remove this video?' : 'Remove this photo?'"
      message="It will be deleted from the project and from storage. This cannot be undone."
      confirm-label="Remove"
      danger
      :busy="deleting"
      @confirm="doDelete"
    />
  </div>
</template>
