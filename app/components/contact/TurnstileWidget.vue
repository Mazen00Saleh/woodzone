<script setup lang="ts">
// Cloudflare Turnstile bot check. Loads Cloudflare's script only on pages that use this component, and only
// when a site key is configured. In "managed" mode most people never see anything.
const token = defineModel<string>({ default: '' })
const emit = defineEmits<{ interactive: [visible: boolean]; failed: [] }>()
const siteKey = useRuntimeConfig().public.turnstileSiteKey

declare global {
  interface Window {
    turnstile?: { render: (el: HTMLElement, opts: Record<string, unknown>) => string; reset: (id: string) => void; remove: (id: string) => void }
  }
}

const el = ref<HTMLElement>()
let widgetId: string | undefined

function loadScript() {
  return new Promise<void>((resolve, reject) => {
    if (window.turnstile) return resolve()
    const existing = document.querySelector<HTMLScriptElement>('script[data-turnstile]')
    const script = existing ?? Object.assign(document.createElement('script'), { src: 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit', async: true })
    script.dataset.turnstile = '1'
    script.addEventListener('load', () => resolve())
    script.addEventListener('error', () => reject(new Error('Turnstile failed to load')))
    if (!existing) document.head.appendChild(script)
  })
}

onMounted(async () => {
  if (!siteKey || !el.value) return
  try {
    await loadScript()
    widgetId = window.turnstile!.render(el.value, {
      sitekey: siteKey,
      action: 'contact', // must match CONTACT_ACTION on the server
      appearance: 'interaction-only',
      theme: 'light',
      callback: (t: string) => {
        token.value = t
        emit('interactive', false)
      },
      // Turnstile only shows its tick box when it cannot decide silently; tell the form so it can say so.
      'before-interactive-callback': () => emit('interactive', true),
      'after-interactive-callback': () => emit('interactive', false),
      'expired-callback': () => (token.value = ''),
      'error-callback': () => {
        token.value = ''
        emit('failed')
      },
      'timeout-callback': () => emit('failed')
    })
  } catch {
    // Script blocked (ad blocker, strict network): the form falls back to showing how to reach us directly.
    token.value = ''
    emit('failed')
  }
})
onBeforeUnmount(() => {
  if (widgetId) window.turnstile?.remove(widgetId)
})

/** Tokens work once: ask for a fresh one after any failed attempt. */
defineExpose({
  reset: () => {
    token.value = ''
    if (widgetId) window.turnstile?.reset(widgetId)
  },
  enabled: !!siteKey
})
</script>

<template>
  <div v-if="siteKey" ref="el" class="min-h-0" />
</template>
