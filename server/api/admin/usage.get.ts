export default defineEventHandler(async (event) => {
  const client = await requireAdmin(event)
  return buildUsageReport(client)
})
