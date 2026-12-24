// Step 1 of an upload: the dashboard asks for a one-time upload URL for one file.
// Checks admin, project, file type/size and the free-tier headroom before any URL is issued.
export default defineEventHandler(async (event) => {
  const client = await requireAdmin(event)
  const body = await readBody<{ projectId?: string; contentType?: string; size?: number }>(event)

  const projectId = body?.projectId ?? ''
  const type = MEDIA_TYPES[body?.contentType ?? '']
  const size = Number(body?.size)
  if (!UUID_RE.test(projectId)) throw createError({ statusCode: 400, statusMessage: 'Invalid project' })
  if (!type) throw createError({ statusCode: 400, statusMessage: 'That file type is not allowed.' })
  if (!Number.isInteger(size) || size <= 0) throw createError({ statusCode: 400, statusMessage: 'Invalid file size' })
  if (size > MAX_STORED_BYTES) throw createError({ statusCode: 413, statusMessage: 'Stored files can be up to 50 MB.' })

  const { data: project, error } = await client.from('projects').select('id').eq('id', projectId).maybeSingle()
  if (error || !project) throw createError({ statusCode: 404, statusMessage: 'Project not found' })

  // Free-plan guard: refuse before we get close to the limit.
  const usage = await buildUsageReport(client)
  if (usage.bytes + size > usage.limitBytes * BLOCK_AT) {
    throw createError({ statusCode: 409, statusMessage: 'Storage is almost full, so uploads are paused to stay within the free allowance.' })
  }

  const key = `projects/${projectId}/${crypto.randomUUID()}.${type.ext}`
  // A video also gets a place for its still picture.
  const [url, stillUrl] = await Promise.all([signUpload(client, key), type.kind === 'video' ? signUpload(client, videoStillPath(key)) : null])
  return {
    key,
    url,
    stillUrl,
    kind: type.kind,
    headers: { 'Content-Type': body.contentType, 'Cache-Control': CACHE_CONTROL }
  }
})
