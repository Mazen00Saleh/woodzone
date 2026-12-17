// Cloudflare R2 (S3-compatible) helpers. Credentials come from server-only runtime config.
import { AwsClient } from 'aws4fetch'
import type { H3Event } from 'h3'

export const MEDIA_TYPES: Record<string, { kind: 'image' | 'video'; ext: string }> = {
  'image/jpeg': { kind: 'image', ext: 'jpg' },
  'image/png': { kind: 'image', ext: 'png' },
  'image/webp': { kind: 'image', ext: 'webp' },
  'image/avif': { kind: 'image', ext: 'avif' },
  'video/mp4': { kind: 'video', ext: 'mp4' },
  'video/webm': { kind: 'video', ext: 'webm' },
  'video/quicktime': { kind: 'video', ext: 'mov' }
}

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const KEY_RE = /^projects\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp|avif|mp4|webm|mov)$/i
export const isValidMediaKey = (key: unknown): key is string => typeof key === 'string' && KEY_RE.test(key)

function config(event: H3Event) {
  const { r2 } = useRuntimeConfig(event)
  if (!r2.accountId || !r2.bucket || !r2.accessKeyId || !r2.secretAccessKey) {
    throw createError({ statusCode: 503, statusMessage: 'Media storage is not configured yet.' })
  }
  return r2
}

const objectUrl = (r2: { accountId: string; bucket: string }, key = '') =>
  `https://${r2.accountId}.r2.cloudflarestorage.com/${r2.bucket}/${key.split('/').map(encodeURIComponent).join('/')}`

const aws = (r2: { accessKeyId: string; secretAccessKey: string }) =>
  new AwsClient({ accessKeyId: r2.accessKeyId, secretAccessKey: r2.secretAccessKey, service: 's3', region: 'auto' })

export const CACHE_CONTROL = 'public, max-age=31536000, immutable'

/** A time-limited upload URL for exactly one object. The content type, size and cache header are part of the signature. */
export async function presignPut(event: H3Event, key: string, opts: { contentType: string; contentLength: number }) {
  const r2 = config(event)
  const url = new URL(objectUrl(r2, key))
  url.searchParams.set('X-Amz-Expires', '600')
  const signed = await aws(r2).sign(url.toString(), {
    method: 'PUT',
    headers: {
      'Content-Type': opts.contentType,
      'Cache-Control': CACHE_CONTROL,
      'Content-Length': String(opts.contentLength)
    },
    aws: { signQuery: true, allHeaders: true }
  })
  return signed.url
}

export async function deleteObject(event: H3Event, key: string) {
  const r2 = config(event)
  const res = await aws(r2).fetch(objectUrl(r2, key), { method: 'DELETE' })
  if (!res.ok && res.status !== 404) throw new Error(`R2 delete failed (${res.status})`)
}

export async function deleteObjects(event: H3Event, keys: string[]) {
  const failed: string[] = []
  for (let i = 0; i < keys.length; i += 4) {
    await Promise.all(
      keys.slice(i, i + 4).map((k) =>
        deleteObject(event, k).catch(() => {
          failed.push(k)
        })
      )
    )
  }
  return failed
}

export async function listKeys(event: H3Event, prefix: string) {
  const r2 = config(event)
  const client = aws(r2)
  const keys: string[] = []
  let token: string | undefined
  for (let page = 0; page < 20; page++) {
    const url = new URL(objectUrl(r2))
    url.searchParams.set('list-type', '2')
    url.searchParams.set('prefix', prefix)
    url.searchParams.set('max-keys', '1000')
    if (token) url.searchParams.set('continuation-token', token)
    const res = await client.fetch(url.toString())
    if (!res.ok) throw new Error(`R2 list failed (${res.status})`)
    const xml = await res.text()
    for (const m of xml.matchAll(/<Key>([^<]+)<\/Key>/g)) keys.push(m[1]!)
    token = xml.match(/<NextContinuationToken>([^<]+)<\/NextContinuationToken>/)?.[1]
    if (!token) break
  }
  return keys
}
