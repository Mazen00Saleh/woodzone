// Public contact form endpoint. Enquiries are saved to the database and read in the dashboard (no email is sent).
// Every layer below runs before anything is saved:
//   origin check → hidden trap field → fill-in time → field validation → Turnstile → spam scoring → rate limit (in the database).
// Nothing but this route can add an enquiry: the database function needs a secret only the server knows.
import { serverSupabaseClient } from '#supabase/server'
import type { Database } from '~~/app/types/database.types'
import { services } from '~~/app/data/services'

type Body = {
  name?: string; email?: string; phone?: string; service?: string; reason?: string; message?: string
  website?: string // hidden trap field: humans never see it, bots fill it
  startedAt?: number // when the visitor opened the form
  token?: string // Turnstile token
}

const REASONS = ['project', 'offering', 'other']
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const fail = (statusCode: number, statusMessage: string) => createError({ statusCode, statusMessage })

async function sha256Hex(text: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  setResponseHeader(event, 'Cache-Control', 'no-store')

  // 1. Only our own site may post here (browsers always send Origin on a form post).
  const site = String(config.public.siteUrl || '').replace(/\/$/, '')
  const allowed = new Set<string>([site, site.replace('://', '://www.')].filter(Boolean))
  if (import.meta.dev) allowed.add('http://localhost:3000')
  const origin = getRequestHeader(event, 'origin') ?? ''
  if (!allowed.has(origin)) throw fail(403, 'This request was not allowed.')

  if (!config.contactSecret) throw fail(503, 'The contact form is not available right now.')

  const body = (await readBody<Body>(event).catch(() => null)) ?? {}

  // 2. Hidden trap field: pretend success so bots learn nothing, and save nothing.
  if (typeof body.website === 'string' && body.website.trim() !== '') return { ok: true }

  // 3. Fill-in time: a human needs more than a few seconds to write a message.
  const elapsed = Date.now() - Number(body.startedAt)
  if (!Number.isFinite(elapsed) || elapsed < 4000 || elapsed > 24 * 3600 * 1000) {
    throw fail(400, 'That was very quick. Please take a moment and try again.')
  }

  // 4. Field validation (same limits as the database).
  const name = String(body.name ?? '').trim()
  const email = String(body.email ?? '').trim()
  const phone = String(body.phone ?? '').trim()
  const service = String(body.service ?? '').trim()
  const reason = String(body.reason ?? '')
  const message = String(body.message ?? '').trim()
  if (name.length < 2 || name.length > 100) throw fail(400, 'Please enter your name.')
  if (!EMAIL.test(email) || email.length > 254) throw fail(400, 'Please enter a valid email address.')
  if (phone && (phone.length > 40 || !/^[+\d][\d\s()-]{5,}$/.test(phone))) throw fail(400, 'Please enter a valid phone number.')
  if (!REASONS.includes(reason)) throw fail(400, 'Please choose what brings you here.')
  if (service && !services.some((s) => s.title === service)) throw fail(400, 'Please choose a service from the list.')
  if (message.length < 10 || message.length > 4000) throw fail(400, 'Please write a message of at least 10 characters.')

  // 5. Bot check
  const ip = getRequestHeader(event, 'cf-connecting-ip') ?? getRequestIP(event, { xForwardedFor: true }) ?? null
  if (config.turnstileSecret) {
    if (!body.token || !(await verifyTurnstile(event, String(body.token), ip))) {
      throw fail(400, 'We could not verify that you are human. Please try again.')
    }
  } else if (!import.meta.dev) {
    throw fail(503, 'The contact form is not available right now.') // never accept unchecked posts in production
  }

  // 6. Sales pitches and spam are saved but filtered (no email).
  const spam = scoreEnquiry({ reason, name, email, message })
  const status = spam.score >= FILTER_AT ? 'filtered' : 'new'

  // 7. Save through the secret-protected database function (it also rate-limits per visitor).
  const client = await serverSupabaseClient<Database>(event)
  const ipHash = ip ? (await sha256Hex(`${ip}|${config.contactSecret}`)).slice(0, 32) : null
  const { error } = await client.rpc('submit_contact_message', {
    p_secret: config.contactSecret,
    p_name: name,
    p_email: email,
    p_phone: phone,
    p_service: service,
    p_reason: reason,
    p_message: message,
    p_status: status,
    p_spam_score: spam.score,
    p_spam_reasons: spam.reasons,
    p_ip_hash: ipHash as string
  })
  if (error) {
    if (error.message.includes('rate_limited')) {
      throw fail(429, 'You have sent several messages already. Please try again later, or call us.')
    }
    console.error('[contact] could not save enquiry:', error.message)
    throw fail(503, 'We could not save your message right now.')
  }

  return { ok: true }
})
