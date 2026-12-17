import type { H3Event } from 'h3'

const TEST_SECRET = /^[123]x0{20,}/ // Cloudflare's published test secrets (development only)

/** Name given to the widget on the contact form; siteverify must echo it back, so a token minted for another form is useless here. */
export const CONTACT_ACTION = 'contact'

/** Verifies a Cloudflare Turnstile token on the server. Tokens are single-use. */
export async function verifyTurnstile(event: H3Event, token: string, ip: string | null, expectedAction = CONTACT_ACTION): Promise<boolean> {
  const config = useRuntimeConfig(event)
  const secret = config.turnstileSecret
  if (!secret || !token || token.length > 2048) return false

  const body = new URLSearchParams({ secret, response: token })
  if (ip) body.set('remoteip', ip)

  let result: { success?: boolean; hostname?: string; action?: string }
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(10_000)
    })
    if (!res.ok) return false
    result = (await res.json()) as typeof result
  } catch {
    return false
  }
  if (result.success !== true) return false

  // Real keys: the token must have been issued for this form, on our own domain.
  if (!TEST_SECRET.test(secret)) {
    if (result.action !== expectedAction) return false
    const host = new URL(config.public.siteUrl || 'http://localhost').hostname
    const ok = [host, `www.${host}`, ...(import.meta.dev ? ['localhost'] : [])]
    if (!result.hostname || !ok.includes(result.hostname)) return false
  }
  return true
}
