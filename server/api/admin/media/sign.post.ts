// Step 1 of an upload: the dashboard asks for a one-time upload URL for one file.
// Checks admin, project, file type/size and the free-tier headroom before any URL is issued.
const MAX_IMAGE_BYTES = 50 * 1024 * 1024
const MAX_VIDEO_BYTES = 500 * 1024 * 1024

export default defineEventHandler(async (event) => {
  const client = await requireAdmin(event)
  const body = await readBody<{ projectId?: string; contentType?: string; size?: number }>(event)

  const projectId = body?.projectId ?? ''
  const type = MEDIA_TYPES[body?.contentType ?? '']
  const size = Number(body?.size)
  if (!UUID_RE.test(projectId)) throw createError({ statusCode: 400, statusMessage: 'Invalid project' })
  if (!type) throw createError({ statusCode: 400, statusMessage: 'That file type is not allowed.' })
  if (!Number.isInteger(size) || size <= 0) throw createError({ statusCode: 400, statusMessage: 'Invalid file size' })
  if (size > (type.kind === 'video' ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES)) {
    throw createError({ statusCode: 413, statusMessage: type.kind === 'video' ? 'Videos can be up to 500 MB.' : 'Photos can be up to 50 MB.' })
  }

  const { data: project, error } = await client.from('projects').select('id').eq('id', projectId).maybeSingle()
  if (error || !project) throw createError({ statusCode: 404, statusMessage: 'Project not found' })

  // Free-tier guard: refuse before we get close to the limits.
  const usage = await buildUsageReport(event, client)
  if (usage.storage.bytes + size > usage.limits.storageBytes * BLOCK_AT) {
    throw createError({ statusCode: 409, statusMessage: 'Storage is almost full, so uploads are paused to stay within the free allowance.' })
  }
  if (usage.operations && usage.operations.classA >= usage.limits.classA * BLOCK_AT) {
    throw createError({ statusCode: 409, statusMessage: 'This month’s free upload allowance is almost used up, so uploads are paused until next month.' })
  }

  const key = `projects/${projectId}/${crypto.randomUUID()}.${type.ext}`
  const url = await presignPut(event, key, { contentType: body.contentType!, contentLength: size })
  return {
    key,
    url,
    kind: type.kind,
    headers: { 'Content-Type': body.contentType, 'Cache-Control': CACHE_CONTROL }
  }
})
