<script setup lang="ts">
// Lets the owner choose a video or photos before the project exists. Files are checked now and
// uploaded automatically once the project has been created.
const props = defineProps<{ kind: 'video' | 'image'; multiple?: boolean; label: string; hint?: string }>()
const files = defineModel<File[]>({ required: true })

const input = ref<HTMLInputElement>()
const dropActive = ref(false)
const rejected = ref<{ name: string; message: string }[]>([])
const accept = computed(() => (props.kind === 'video' ? VIDEO_TYPES : IMAGE_TYPES).join(','))

function add(list: FileList | File[] | null | undefined) {
  if (!list) return
  rejected.value = []
  const next = props.multiple ? [...files.value] : []
  for (const file of Array.from(list)) {
    const check = checkMediaFile(file)
    if (!check.ok) rejected.value.push({ name: file.name, message: check.message })
    else if (check.kind !== props.kind) rejected.value.push({ name: file.name, message: props.kind === 'video' ? 'This is a photo. Add photos in the Photos section.' : 'This is a video. Add it in the Video section.' })
    else if (!next.some((f) => f.name === file.name && f.size === file.size && f.lastModified === file.lastModified)) next.push(file)
    if (!props.multiple && next.length) break
  }
  files.value = next
}
const remove = (i: number) => (files.value = files.value.filter((_, idx) => idx !== i))
</script>

<template>
  <div>
    <div
      class="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed px-4 py-3 transition-colors"
      :class="dropActive ? 'border-wood bg-wood/5' : 'border-stone bg-[#faf9f7]'"
      @dragover.prevent="dropActive = true"
      @dragleave.prevent="dropActive = false"
      @drop.prevent="(e) => { dropActive = false; add(e.dataTransfer?.files) }"
    >
      <p class="text-sm text-charcoal/60">{{ hint ?? 'Drag a file here or' }}</p>
      <button type="button" class="rounded-md border border-stone bg-white px-3 py-1.5 text-sm font-medium text-charcoal/80 hover:border-charcoal/30" @click="input?.click()">{{ label }}</button>
      <input ref="input" type="file" :multiple="multiple" class="sr-only" tabindex="-1" :accept="accept" @change="(e) => { add((e.target as HTMLInputElement).files); (e.target as HTMLInputElement).value = '' }" />
    </div>

    <ul v-if="rejected.length" class="mt-2 space-y-1" role="alert">
      <li v-for="r in rejected" :key="r.name" class="rounded-md bg-red-50 px-3 py-1.5 text-xs text-red-800"><strong class="font-medium">{{ r.name }}:</strong> {{ r.message }}</li>
    </ul>

    <ul v-if="files.length" class="mt-2 flex flex-wrap gap-2">
      <li v-for="(f, i) in files" :key="`${f.name}-${f.size}-${f.lastModified}`" class="flex max-w-full items-center gap-2 rounded-full border border-stone bg-white py-1 pl-3 pr-1.5 text-xs">
        <span class="truncate">{{ f.name }} <span class="text-charcoal/50">· {{ formatBytes(f.size) }}</span></span>
        <button type="button" class="rounded-full px-1.5 text-charcoal/50 hover:bg-stone-light hover:text-red-700" :aria-label="`Remove ${f.name}`" @click="remove(i)">✕</button>
      </li>
    </ul>
  </div>
</template>
