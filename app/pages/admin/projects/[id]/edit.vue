<script setup lang="ts">
import type { ProjectFormInput } from '~/types/models'

definePageMeta({ layout: 'admin' })
useSeoMeta({ title: 'Edit project | Wood Zone dashboard', robots: 'noindex, nofollow' })

const route = useRoute()
const id = computed(() => String(route.params.id))
const { data: project, status, error, refresh } = await useAdminProject(id)
// Show the skeleton only while there is nothing to show: a refresh must not unmount the form or an upload.
const loading = computed(() => !project.value && (status.value === 'idle' || status.value === 'pending'))

const { update, remove } = useAdminProjectActions()
const flash = useFlash()
const submitting = ref(false)
const uploading = ref(false)
const errorMessage = ref('')
const arrivedFromCreate = route.query.created === '1'
const uploadProblem = ref('')

// Leaving mid-upload would lose the file, so ask first (both for links in the dashboard and for closing the tab).
onBeforeRouteLeave(() => !uploading.value || window.confirm('Files are still uploading. If you leave now, they may not be saved. Leave anyway?'))
const warnBeforeUnload = (e: BeforeUnloadEvent) => {
  if (uploading.value) e.preventDefault()
}
onMounted(() => window.addEventListener('beforeunload', warnBeforeUnload))
onBeforeUnmount(() => window.removeEventListener('beforeunload', warnBeforeUnload))

const initial = computed<ProjectFormInput | undefined>(() =>
  project.value
    ? {
        title: project.value.title,
        slug: project.value.slug,
        summary: project.value.summary ?? '',
        is_published: project.value.is_published
      }
    : undefined
)

// Save: store the changes, then go back to the list with a confirmation so it is clear it worked.
async function onSubmit(values: ProjectFormInput) {
  submitting.value = true
  errorMessage.value = ''
  try {
    await update(id.value, values)
    flash.value = { type: 'success', text: `“${values.title.trim()}” was saved.` }
    await navigateTo('/admin/projects')
  } catch (e) {
    errorMessage.value = projectErrorMessage(e)
    submitting.value = false
  }
}

// Files chosen on the New project page finish uploading here, then we return to the list.
async function onBatchDone({ failed }: { failed: number }) {
  if (!arrivedFromCreate) return
  if (failed === 0) {
    flash.value = { type: 'success', text: `“${project.value?.title ?? 'The project'}” was created and its files uploaded.` }
    await navigateTo('/admin/projects')
  } else {
    uploadProblem.value = `The project was created, but ${failed === 1 ? 'one file' : `${failed} files`} could not be uploaded. You can add ${failed === 1 ? 'it' : 'them'} again below, then click Save.`
  }
}

// Delete
const confirm = ref<{ open: () => void; close: () => void }>()
const deleting = ref(false)
const deleteError = ref('')
async function onDelete() {
  deleting.value = true
  deleteError.value = ''
  try {
    const { filesRemoved } = await remove(id.value)
    confirm.value?.close()
    flash.value = filesRemoved
      ? { type: 'success', text: 'The project was deleted.' }
      : { type: 'error', text: 'The project was deleted, but some of its stored files could not be removed. They are no longer visible to visitors.' }
    await navigateTo('/admin/projects')
  } catch (e) {
    deleteError.value = projectErrorMessage(e)
    confirm.value?.close()
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <div class="max-w-5xl">
    <div v-if="loading" class="space-y-4">
      <div class="h-8 w-1/3 animate-pulse rounded bg-stone-light" />
      <div class="grid gap-4 xl:grid-cols-2"><div class="h-72 animate-pulse rounded-xl bg-stone-light" /><div class="h-72 animate-pulse rounded-xl bg-stone-light" /></div>
    </div>

    <div v-else-if="error" class="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
      {{ projectErrorMessage(error) }}
      <button type="button" class="ml-2 font-medium underline" @click="() => refresh()">Try again</button>
    </div>

    <div v-else-if="!project" class="rounded-xl border border-stone bg-white p-8 text-center">
      <h1 class="text-xl font-semibold">Project not found</h1>
      <p class="mt-2 text-sm text-charcoal/60">It may have been deleted, or the address is wrong.</p>
      <NuxtLink to="/admin/projects" class="mt-5 inline-block rounded-md bg-wood px-4 py-2 text-sm font-medium text-white hover:bg-wood-light">Back to projects</NuxtLink>
    </div>

    <template v-else>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2.5">
            <h1 class="truncate text-xl font-semibold sm:text-2xl">{{ project.title }}</h1>
            <StatusBadge :published="project.is_published" />
          </div>
        </div>
        <div class="flex items-center gap-2">
          <NuxtLink to="/admin/projects" class="rounded-md border border-stone bg-white px-4 py-2 text-sm font-medium text-charcoal/80 hover:border-charcoal/30">Cancel</NuxtLink>
          <button
            type="submit"
            form="project-form"
            class="rounded-md bg-wood px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-wood-light disabled:opacity-60"
            :disabled="submitting || uploading"
          >
            {{ submitting ? 'Saving…' : uploading ? 'Uploading…' : 'Save' }}
          </button>
        </div>
      </div>

      <p v-if="arrivedFromCreate && uploading" class="mt-4 rounded-md bg-sky-50 px-3 py-2 text-sm text-sky-900" role="status">
        Project created. Uploading your files; you’ll go back to the project list when they finish. Please keep this page open.
      </p>
      <p v-if="uploadProblem" class="mt-4 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900" role="alert">{{ uploadProblem }}</p>

      <div class="mt-5 grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
        <section class="min-w-0 rounded-xl border border-stone bg-white p-4 sm:p-5">
          <h2 class="mb-3 text-sm font-semibold">Details</h2>
          <ProjectForm mode="edit" :initial="initial" :error-message="errorMessage" @submit="onSubmit" />
        </section>

        <div class="min-w-0 space-y-4">
          <section class="min-w-0 rounded-xl border border-stone bg-white p-4 sm:p-5">
            <h2 class="mb-3 text-sm font-semibold">Media</h2>
            <ProjectMediaManager
              :project-id="project.id"
              :media="project.media"
              :cover-id="project.cover_media_id"
              @update:uploading="(v) => (uploading = v)"
              @batch-done="onBatchDone"
            />
          </section>

          <section class="min-w-0 rounded-xl border border-stone bg-white p-4 sm:p-5">
            <h2 class="mb-3 text-sm font-semibold">QR code</h2>
            <QrPanel :token="project.qr_token" :slug="project.slug" :title="project.title" :published="project.is_published" />
          </section>
        </div>
      </div>

      <div class="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-white px-4 py-3 sm:px-5">
        <div>
          <p class="text-sm font-medium text-red-800">Delete project</p>
          <p class="text-xs text-charcoal/60">Permanently removes it, its video and photos, and stops its QR code from working.</p>
          <p v-if="deleteError" class="mt-1 text-xs text-red-700" role="alert">{{ deleteError }}</p>
        </div>
        <button type="button" class="rounded-md border border-red-300 px-3 py-1.5 text-sm font-medium text-red-800 hover:bg-red-50 disabled:opacity-60" :disabled="uploading" @click="confirm?.open()">Delete…</button>
      </div>

      <ConfirmDialog
        ref="confirm"
        title="Delete this project?"
        :message="`“${project.title}” and its video and photos will be permanently deleted. Its QR code will stop working.`"
        confirm-label="Delete permanently"
        danger
        :busy="deleting"
        @confirm="onDelete"
      />
    </template>
  </div>
</template>
