// Content-Security-Policy: tells the browser which places a page may load things from, so injected code cannot run.
// Every page view gets a fresh one-time code (nonce) and only scripts carrying it are allowed.
// A new outside service (analytics, another map, a font host) must be added to the lists below or it will be blocked.
export default defineNitroPlugin((nitro) => {
  if (import.meta.dev) return

  nitro.hooks.hook('render:html', (html, { event }) => {
    const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))))
    const { public: pub, r2 } = useRuntimeConfig(event)
    const supabase = pub.supabase.url ? new URL(pub.supabase.url).origin : ''
    const media = pub.mediaBaseUrl ? new URL(pub.mediaBaseUrl).origin : ''
    const uploads = r2.accountId ? `https://${r2.accountId}.r2.cloudflarestorage.com` : ''

    // Only the parts Nuxt itself writes get the code. The page content (html.body) never does.
    const allow = (parts: string[]) => parts.map((part) => part.replace(/<script(?=[\s>])/g, `<script nonce="${nonce}"`))
    html.head = allow(html.head)
    html.bodyPrepend = allow(html.bodyPrepend)
    html.bodyAppend = allow(html.bodyAppend)

    const policy: Record<string, string[]> = {
      'default-src': ["'self'"],
      'script-src': ["'self'", `'nonce-${nonce}'`, 'https://challenges.cloudflare.com'],
      'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      'font-src': ["'self'", 'https://fonts.gstatic.com'],
      'img-src': ["'self'", 'data:', 'blob:', media],
      'media-src': ["'self'", 'blob:', media],
      'connect-src': ["'self'", supabase, supabase.replace(/^https/, 'wss'), uploads], // uploads: the dashboard sends files straight to R2
      'worker-src': ["'self'", 'blob:'], // the video converter runs in a worker
      'frame-src': ['https://challenges.cloudflare.com', 'https://www.google.com'], // bot check and map
      'frame-ancestors': ["'none'"],
      'form-action': ["'self'"],
      'base-uri': ["'self'"],
      'object-src': ["'none'"]
    }
    setResponseHeader(
      event,
      'Content-Security-Policy',
      Object.entries(policy).map(([name, sources]) => `${name} ${sources.filter(Boolean).join(' ')}`).join('; ')
    )
  })
})
