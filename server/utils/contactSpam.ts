// Scores an enquiry for how much it looks like a sales pitch or spam. Score >= FILTER_AT goes to the dashboard's
// Filtered tab (kept, never deleted, and no email). Real clients caught by mistake can be moved back to the inbox.
export const FILTER_AT = 50

export type SpamResult = { score: number; reasons: string[] }

const PITCH_PHRASES: [string, RegExp][] = [
  ['SEO / search ranking', /\bseo\b|search engine optimi|rank (on|in) google|first page of google|domain authority|backlink|link[- ]building|guest post|sponsored post/i],
  ['marketing or lead services', /digital marketing|social media marketing|marketing agency|lead[- ]gen|b2b|grow your business|boost your|increase your (traffic|sales|revenue)|promote your|advertis/i],
  ['web or software development', /web ?design|website design|web development|app development|software development|mobile app/i],
  ['offering services to us', /\bwe (offer|provide|specialize|specialise|can help)\b|\bour (services|team can|company offers|agency)\b|free (audit|quote for your website)/i],
  ['outsourcing / white label', /outsourc|white[- ]label/i],
  ['partnership or business pitch', /partnership opportunity|collaboration opportunity|business proposal|investment opportunity|cold email|limited time offer|dear business owner|dear sir\/madam/i],
  ['finance or crypto', /\bcrypto|bitcoin|\bforex\b|\bloan\b|casino|viagra|buy followers/i],
  // Arabic
  ['Arabic: marketing', /تسويق|سيو|تحسين محركات/],
  ['Arabic: offering services', /خدماتنا|نقدم لكم|نوفر لكم|عرض خاص/],
  ['Arabic: web, ads or software', /تصميم موقع|تصميم مواقع|إعلانات|اعلانات|ممول|برمجة/],
  ['Arabic: finance or followers', /استثمار|قرض|متابعين/]
]

// Words real woodwork enquiries tend to contain. They lower the score a little.
const WOODWORK = /\b(wood|woodwork|villa|doors?|pergolas?|cladding|partitions?|cubicles?|laborator(y|ies)|facade|façade|joinery|fit-?out|panels?|soffit|ceiling)\b|خشب|فيلا|باب|أبواب|واجهة/i

const URL_LIKE = /(https?:\/\/|www\.)\S+|\b[a-z0-9-]{2,}\.(com|net|org|io|co|info|biz|xyz|ru|top|online|site|agency|digital)\b(\/\S*)?/gi

export function scoreEnquiry(input: { reason: string; name: string; email: string; message: string }): SpamResult {
  const reasons: string[] = []
  let score = 0
  const message = input.message
  const text = `${input.name} ${message}`

  if (input.reason === 'offering') {
    score += 100
    reasons.push('Chose “offering a service or partnership”')
  }

  // Links (ignoring the visitor's own email domain)
  const ownDomain = input.email.split('@')[1]?.toLowerCase()
  const links = new Set((message.match(URL_LIKE) ?? []).map((l) => l.toLowerCase()).filter((l) => !ownDomain || !l.includes(ownDomain)))
  if (links.size >= 2) {
    score += 60
    reasons.push(`Contains ${links.size} links`)
  } else if (links.size === 1) {
    score += 30
    reasons.push('Contains a link')
  }

  let phraseHits = 0
  for (const [label, re] of PITCH_PHRASES) {
    if (re.test(text)) {
      phraseHits++
      reasons.push(`Sales wording: ${label}`)
    }
  }
  score += Math.min(phraseHits, 3) * 35

  if (URL_LIKE.test(input.name)) {
    score += 30
    reasons.push('Link in the name field')
  }
  URL_LIKE.lastIndex = 0

  const letters = message.replace(/[^A-Za-z]/g, '')
  if (letters.length >= 30 && letters.replace(/[^A-Z]/g, '').length / letters.length > 0.6) {
    score += 15
    reasons.push('Mostly capital letters')
  }
  if (/(.)\1{7,}/.test(message)) {
    score += 15
    reasons.push('Repeated characters')
  }

  if (score > 0 && WOODWORK.test(message)) {
    score -= 20
    reasons.push('Mentions woodwork (lowers the score)')
  }

  return { score: Math.max(0, score), reasons }
}
