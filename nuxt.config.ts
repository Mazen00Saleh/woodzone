import { fileURLToPath } from 'node:url'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxtjs/tailwindcss', '@nuxt/icon', '@nuxtjs/supabase'],
  // Supabase: URL and publishable key come from NUXT_PUBLIC_SUPABASE_URL / NUXT_PUBLIC_SUPABASE_KEY (.env).
  // The module's built-in login redirect is off; app/middleware/admin.global.ts handles /admin access.
  supabase: {
    redirect: false,
    types: '~/types/database.types.ts'
  },
  runtimeConfig: {
    // Server-only secrets (never exposed to the browser).
    // Contact form: shared secret for the database submit function, and the Turnstile secret.
    contactSecret: '',
    turnstileSecret: '',
    public: {
      // Cloudflare Turnstile site key (public by design).
      turnstileSiteKey: '',
      // Production domain encoded in QR codes (NUXT_PUBLIC_SITE_URL). Must not change once codes are printed.
      siteUrl: ''
    }
  },
  routeRules: {
    // Admin dashboard runs in the browser only and is never indexed.
    '/admin/**': { ssr: false, headers: { 'X-Robots-Tag': 'noindex, nofollow' } }
  },
  // Security headers for the live site (left out in development, where they would block Nuxt's dev tools).
  // The Content-Security-Policy is added per page in server/plugins/csp.ts because it carries a one-time code.
  $production: {
    routeRules: {
      '/**': {
        headers: {
          'Strict-Transport-Security': 'max-age=31536000',
          'X-Content-Type-Options': 'nosniff',
          'X-Frame-Options': 'DENY',
          'Referrer-Policy': 'strict-origin-when-cross-origin',
          'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()'
        }
      }
    }
  },
  hooks: {
    // On Cloudflare, use our small wrapper around Nitro's entry (see server/worker.ts).
    'nitro:init'(nitro) {
      if (nitro.options.preset === 'cloudflare-module') nitro.options.entry = fileURLToPath(new URL('./server/worker.ts', import.meta.url))
    }
  },
  // Tailwind's nesting plugin is not used (and tailwindcss 3.4 does not ship it), so disable it to silence the build warning.
  postcss: { plugins: { 'tailwindcss/nesting': false } },
  css: ['lenis/dist/lenis.css', '~/assets/css/main.css'],
  // Folders group components for maintainability; names stay unprefixed (<Container>, <AppHeader>).
  components: [{ path: '~/components', pathPrefix: false }],
  app: {
    // Not the default /_nuxt/: some browsers stored "not found" answers for scripts there during the 24 Dec 2026 deployment.
    buildAssetsDir: '/_wz/',
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'Wood Zone | Interior & Exterior Woodworking',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'Wood Zone is a Jordanian specialist in interior and exterior woodworking, design, manufacturing and installation.'
        },
        { name: 'theme-color', content: '#101a2e' },
        { property: 'og:site_name', content: 'Wood Zone' },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: 'Wood Zone | Interior & Exterior Woodworking' },
        { property: 'og:description', content: 'Premium interior and exterior woodwork for villas, palaces and commercial buildings, plus laboratories and toilet cubicle partitions.' }
      ],
      link: [
        { rel: 'icon', type: 'image/png', href: '/favicon.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..700&family=Instrument+Sans:wght@400..600&family=Inter:wght@400;500;600&display=swap'
        }
      ]
    }
  }
})
