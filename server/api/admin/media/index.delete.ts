// Removes stored files for specific media items (used when the owner deletes a photo or video,
// or when a database record could not be saved after its upload).
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readBody<{ keys?: unknown }>(event)
  const keys = Array.isArray(body?.keys) ? body.keys : []
  if (!keys.length || keys.length > 50 || !keys.every(isValidMediaKey)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid file list' })
  }
  const failed = await deleteObjects(event, keys as string[])
  return { removed: keys.length - failed.length, failed }
})
