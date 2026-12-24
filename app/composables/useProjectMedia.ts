import type { TablesInsert } from '~/types/database.types'
import type { MediaKind, ProjectMediaRecord } from '~/types/models'

export type UploadTask = {
  id: string
  name: string
  kind: MediaKind
  status: 'preparing' | 'converting' | 'uploading' | 'saving' | 'done' | 'error'
  progress: number
  message?: string
}

const CONCURRENCY = 3

const apiMessage = (e: unknown, fallback: string) => {
  const err = e as { data?: { statusMessage?: string }; statusMessage?: string; statusCode?: number }
  if (err?.statusCode && err.statusCode < 500 && (err.data?.statusMessage || err.statusMessage)) return (err.data?.statusMessage || err.statusMessage)!
  if (err?.statusCode === 503) return 'Media storage is not set up yet.'
  return fallback
}

/** Sends the file straight to Supabase Storage with real upload progress (fetch cannot report it). */
function putWithProgress(url: string, body: Blob, headers: Record<string, string>, onProgress: (fraction: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('PUT', url)
    for (const [k, v] of Object.entries(headers)) xhr.setRequestHeader(k, v)
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total)
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload was rejected (${xhr.status}). Please try again.`)))
    xhr.onerror = () => reject(new Error('The connection was interrupted. Check your internet and try again.'))
    xhr.onabort = () => reject(new Error('The upload was cancelled.'))
    xhr.send(body)
  })
}

/**
 * Everything the media manager does for one project. State lives here (seeded once from the loaded project),
 * so saving the project's text never resets the media list or interrupts an upload.
 */
export function useProjectMedia(projectId: string, initialMedia: ProjectMediaRecord[], initialCoverId: string | null) {
  const client = useSupabaseClient()
  const items = ref<ProjectMediaRecord[]>([...initialMedia].sort((a, b) => a.position - b.position))
  const coverId = ref<string | null>(initialCoverId)
  const uploads = ref<UploadTask[]>([])
  const errorMessage = ref('')
  let nextPosition = items.value.reduce((max, m) => Math.max(max, m.position), -1) + 1

  const refreshCounts = () => refreshNuxtData('admin-projects')
  const update = (id: string, patch: Partial<UploadTask>) => {
    const t = uploads.value.find((u) => u.id === id)
    if (t) Object.assign(t, patch)
  }

  async function runUpload(task: UploadTask, file: File, position: number): Promise<ProjectMediaRecord | null> {
    try {
      let blob: Blob = file
      let mime = file.type.toLowerCase()
      let width: number | null = null
      let height: number | null = null
      let still: Blob | null = null

      if (task.kind === 'image') {
        const out = await resavePhoto(file)
        blob = out.blob
        mime = out.mime
        width = out.width
        height = out.height
      } else if (task.kind === 'video') {
        // Every video is stored as a standard MP4, whatever the camera or phone produced.
        update(task.id, { status: 'converting', progress: 0 })
        const out = await toMp4(file, (f) => update(task.id, { progress: f }))
        blob = out.blob
        mime = out.mime
        width = out.width
        height = out.height
        still = await videoStill(blob)
      }

      update(task.id, { status: 'uploading', progress: 0 })
      const signed = await $fetch<{ key: string; url: string; stillUrl: string | null; headers: Record<string, string> }>('/api/admin/media/sign', {
        method: 'POST',
        body: { projectId, contentType: mime, size: blob.size }
      }).catch((e) => {
        throw new Error(apiMessage(e, 'Could not start the upload. Please try again.'))
      })

      // The still goes first and is only a helper: without it, pages fall back to showing the video itself.
      if (still && signed.stillUrl) {
        await putWithProgress(signed.stillUrl, still, { ...signed.headers, 'Content-Type': 'image/jpeg' }, () => {}).catch(() => {})
      }
      await putWithProgress(signed.url, blob, signed.headers, (f) => update(task.id, { progress: f }))

      update(task.id, { status: 'saving', progress: 1 })
      const row: TablesInsert<'project_media'> = {
        project_id: projectId,
        kind: task.kind,
        storage_path: signed.key,
        mime_type: mime,
        size_bytes: blob.size,
        width,
        height,
        position
      }
      const { data, error } = await client.from('project_media').insert(row).select('*').single()
      if (error) {
        // The file is in storage but has no record: remove it so nothing is orphaned.
        await $fetch('/api/admin/media', { method: 'DELETE', body: { keys: [signed.key] } }).catch(() => {})
        throw new Error('The file uploaded but could not be saved. Please try again.')
      }

      const saved = data as ProjectMediaRecord
      items.value = [...items.value, saved].sort((a, b) => a.position - b.position)
      update(task.id, { status: 'done' })
      setTimeout(() => (uploads.value = uploads.value.filter((u) => u.id !== task.id)), 3000)
      return saved
    } catch (e) {
      update(task.id, { status: 'error', message: e instanceof Error ? e.message : 'Upload failed.' })
      return null
    }
  }

  /** Validates, orders and uploads the chosen files (up to 3 at a time). Positions are fixed now so order matches selection. */
  async function addFiles(files: File[], opts: { replaceVideo?: boolean } = {}): Promise<{ failed: number }> {
    const queue: { task: UploadTask; file: File; position: number }[] = []
    let failed = 0
    for (const file of files) {
      const check = checkMediaFile(file)
      const task: UploadTask = {
        id: crypto.randomUUID(),
        name: file.name,
        kind: check.ok ? check.kind : 'image',
        status: check.ok ? 'preparing' : 'error',
        progress: 0,
        message: check.ok ? undefined : check.message
      }
      uploads.value.push(task)
      if (check.ok) queue.push({ task, file, position: nextPosition++ })
    }

    let cursor = 0
    const worker = async () => {
      while (cursor < queue.length) {
        const job = queue[cursor++]!
        const saved = await runUpload(job.task, job.file, job.position)
        if (!saved) failed++
        else if (opts.replaceVideo && saved.kind === 'video') {
          // The new video is safely stored, so the previous one can go.
          for (const old of items.value.filter((m) => m.kind === 'video' && m.id !== saved.id)) await remove(old).catch(() => {})
        }
      }
    }
    await Promise.all(Array.from({ length: Math.min(CONCURRENCY, queue.length) }, worker))
    // Files refused before upload (wrong type, too large) also count as failures of this batch.
    failed += files.length - queue.length
    await refreshCounts()
    return { failed }
  }

  const dismissUpload = (id: string) => (uploads.value = uploads.value.filter((u) => u.id !== id))

  async function remove(item: ProjectMediaRecord): Promise<{ fileRemoved: boolean }> {
    errorMessage.value = ''
    const { error } = await client.from('project_media').delete().eq('id', item.id)
    if (error) {
      errorMessage.value = projectErrorMessage(error)
      throw error
    }
    items.value = items.value.filter((m) => m.id !== item.id)
    if (coverId.value === item.id) coverId.value = null // the database clears it too
    refreshCounts()
    const result = await $fetch<{ failed: string[] }>('/api/admin/media', { method: 'DELETE', body: { keys: [item.storage_path] } }).catch(() => null)
    return { fileRemoved: !!result && result.failed.length === 0 }
  }

  async function setCover(item: ProjectMediaRecord) {
    if (item.kind !== 'image') return
    errorMessage.value = ''
    const previous = coverId.value
    coverId.value = item.id
    const { error } = await client.from('projects').update({ cover_media_id: item.id }).eq('id', projectId)
    if (error) {
      coverId.value = previous
      errorMessage.value = projectErrorMessage(error)
    }
  }

  const videos = computed(() => items.value.filter((m) => m.kind === 'video'))
  const photos = computed(() => items.value.filter((m) => m.kind === 'image'))

  /** Moves a photo within the photo list. Videos always stay first. Sends the full list: the database only renumbers ids it is given. */
  async function reorderPhotos(from: number, to: number) {
    const list = photos.value
    if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return
    errorMessage.value = ''
    const previous = items.value
    const nextPhotos = [...list]
    const [moved] = nextPhotos.splice(from, 1)
    nextPhotos.splice(to, 0, moved!)
    const next = [...videos.value, ...nextPhotos]
    items.value = next.map((m, i) => ({ ...m, position: i }))
    const { error } = await client.rpc('reorder_project_media', { p_project_id: projectId, p_media_ids: next.map((m) => m.id) })
    if (error) {
      items.value = previous
      errorMessage.value = projectErrorMessage(error)
    }
  }

  // Same rule as the public site (see projectCover): a chosen photo, else the first photo only when there is no video.
  const effectiveCoverId = computed(
    () => items.value.find((m) => m.id === coverId.value && m.kind === 'image')?.id ?? (items.value.some((m) => m.kind === 'video') ? null : (items.value.find((m) => m.kind === 'image')?.id ?? null))
  )
  const uploading = computed(() => uploads.value.some((u) => u.status !== 'done' && u.status !== 'error'))

  return { items, videos, photos, coverId, effectiveCoverId, uploads, uploading, errorMessage, addFiles, dismissUpload, remove, setCover, reorderPhotos }
}
