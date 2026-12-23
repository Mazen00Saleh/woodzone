// /sitemap.xml: the list of public pages for search engines. Built on request, so a newly published
// project appears here (and an unpublished one leaves) without a new deployment.
import { serverSupabaseClient } from '#supabase/server'
import type { Database } from '~~/app/types/database.types'
import { legalNav, mainNav } from '~~/app/data/navigation'
import { listPublishedProjects } from '~~/app/repositories/projects'

const xml = (text: string) =>
  text.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!)

export default defineEventHandler(async (event) => {
  const { siteUrl, mediaBaseUrl } = useRuntimeConfig(event).public
  const site = (siteUrl || getRequestURL(event).origin).replace(/\/+$/, '')
  const media = mediaBaseUrl.replace(/\/+$/, '')

  const client = await serverSupabaseClient<Database>(event)
  const projects = await listPublishedProjects(client).catch((error) => {
    // An error tells search engines to try again later. A list without the projects would look like they were removed.
    console.error('[sitemap] could not load projects:', error?.message)
    throw createError({ statusCode: 503, statusMessage: 'The sitemap is not available right now.' })
  })

  const url = (path: string, lastmod?: string, images: string[] = []) =>
    [
      '  <url>',
      `    <loc>${xml(site + path)}</loc>`,
      ...(lastmod ? [`    <lastmod>${new Date(lastmod).toISOString()}</lastmod>`] : []),
      ...images.map((src) => `    <image:image><image:loc>${xml(src)}</image:loc></image:image>`),
      '  </url>'
    ].join('\n')

  const entries = [
    ...[...mainNav, ...legalNav].map((item) => url(item.to)),
    ...projects.map((p) =>
      url(`/projects/${p.slug}`, p.updated_at, p.media.filter((m) => m.kind === 'image').map((m) => `${media}/${m.storage_path}`))
    )
  ]

  setResponseHeaders(event, { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' })
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...entries,
    '</urlset>',
    ''
  ].join('\n')
})
