// Removes everything stored under a project's folder (called after the project itself is deleted).
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = getRouterParam(event, 'id') ?? ''
  if (!UUID_RE.test(id)) throw createError({ statusCode: 400, statusMessage: 'Invalid project' })
  const keys = await listKeys(event, `projects/${id}/`)
  const failed = await deleteObjects(event, keys)
  return { removed: keys.length - failed.length, failed: failed.length }
})
