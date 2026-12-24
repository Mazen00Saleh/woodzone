<script setup lang="ts">
import type { ProjectFormInput } from '~/types/models'

definePageMeta({ layout: 'admin' })
useSeoMeta({ title: 'New project | Wood Zone dashboard', robots: 'noindex, nofollow' })

const { create } = useAdminProjectActions()
const handoff = usePendingUploads()
const flash = useFlash()

const stagedVideo = ref<File[]>([])
const stagedPhotos = ref<File[]>([])
const submitting = ref(false)
const errorMessage = ref('')

async function onSubmit(values: ProjectFormInput) {
  submitting.value = true
  errorMessage.value = ''
  try {
    const id = await create(values)
    const files = [...stagedVideo.value, ...stagedPhotos.value] // the video goes first
    if (files.length) {
      // The edit page uploads these, then returns to the project list.
      handoff.value = { projectId: id, files }
      await navigateTo(`/admin/projects/${id}/edit?created=1`)
    } else {
      flash.value = { type: 'success', text: `“${values.title.trim()}” was created.` }
      await navigateTo('/admin/projects')
    }
  } catch (e) {
    errorMessage.value = projectErrorMessage(e)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="max-w-5xl">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-xl font-semibold sm:text-2xl">New project</h1>
      </div>
      <div class="flex items-center gap-2">
        <NuxtLink to="/admin/projects" class="rounded-md border border-stone bg-white px-4 py-2 text-sm font-medium text-charcoal/80 hover:border-charcoal/30">Cancel</NuxtLink>
        <button type="submit" form="project-form" class="rounded-md bg-wood px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-wood-light disabled:opacity-60" :disabled="submitting">
          {{ submitting ? 'Creating…' : 'Create project' }}
        </button>
      </div>
    </div>

    <div class="mt-5 grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
      <section class="min-w-0 rounded-xl border border-stone bg-white p-4 sm:p-5">
        <h2 class="mb-3 text-sm font-semibold">Details</h2>
        <ProjectForm mode="create" :error-message="errorMessage" @submit="onSubmit" />
      </section>

      <section class="space-y-4 rounded-xl border border-stone bg-white p-4 sm:p-5">
        <div>
          <h2 class="text-sm font-semibold">Video</h2>
          <p class="mb-2 mt-0.5 text-[11px] text-charcoal/50">The project’s showcase video. It uploads when you create the project. Any common format (MP4, MOV, WebM), up to 500 MB. It is converted to MP4 so it plays everywhere, and made smaller if it is over 50 MB.</p>
          <StagedFiles v-model="stagedVideo" kind="video" label="Choose video" />
        </div>
        <div>
          <h2 class="text-sm font-semibold">Photos <span class="font-normal text-charcoal/45">(optional)</span></h2>
          <StagedFiles v-model="stagedPhotos" kind="image" multiple label="Choose photos" />
        </div>
      </section>
    </div>
  </div>
</template>
