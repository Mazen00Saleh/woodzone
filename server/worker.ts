// The live site's Cloudflare entry: Nitro's own handler, plus one rule. Error answers must never be stored.
// Without it, a script that is missing for a moment during a deployment is answered with "404, keep for a year"
// (Cloudflare adds the build files' cache header to missing files too), and that visitor's browser stays broken.
import worker from 'nitropack/presets/cloudflare/runtime/cloudflare-module'

type FetchHandler = (request: Request, env: unknown, context: unknown) => Promise<Response>

export default {
  ...worker,
  async fetch(request: Request, env: unknown, context: unknown) {
    const response = await (worker.fetch as unknown as FetchHandler)(request, env, context)
    if (response.status < 400) return response
    const fresh = new Response(response.body, response)
    fresh.headers.set('Cache-Control', 'no-store')
    return fresh
  }
}
