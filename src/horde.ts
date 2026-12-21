// Public anonymous key documented by AI Horde. No personal tokens, image
// uploads, cookies, prior conversation or gallery metadata in this client.
const api = 'https://aihorde.net/api/v2/generate/'
const agent = { 'Client-Agent': 'Calyx:2.0:https://github.com/Cardin-Ia/calyx' }
const valid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i
export function imageRequest(prompt: string) {
  return {
    prompt:
      prompt.slice(0, 1500).replace(/###/g, ' ') +
      ', single isolated subject, entire silhouette visible, centered composition, fine detail, dimensional studio lighting, plain neutral background###cropped, text, logo, watermark, clutter, blurry, extra limbs',
    models: ['Dreamshaper', 'AbsoluteReality', 'Deliberate'],
    params: { width: 512, height: 512, steps: 22, cfg_scale: 7, sampler_name: 'k_euler_a', n: 1 },
    nsfw: false,
    censor_nsfw: true,
    shared: false,
    r2: false,
    trusted_workers: true,
  }
}
async function call(route: string, options: RequestInit = {}) {
  const response = await fetch(api + route, {
    headers: agent,
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(30000),
    cache: 'no-store',
    ...options,
  })
  if (!response.ok)
    throw Error(
      response.status === 429
        ? 'The free queue is busy. Try again later.'
        : response.status === 404
          ? 'The request expired. Please try again.'
          : 'AI Horde unavailable (' + response.status + ').',
    )
  return response.json()
}
export async function submit(prompt: string) {
  const { id } = await call('async', {
    method: 'POST',
    headers: { ...agent, 'Content-Type': 'application/json', apikey: '0000000000' },
    body: JSON.stringify(imageRequest(prompt)),
  })
  if (!valid.test(id)) throw Error('The service returned no job ID.')
  return id as string
}
export async function check(id: string) {
  if (!valid.test(id)) throw Error('Invalid job ID')
  return call('check/' + id)
}
export async function cancel(id: string) {
  if (valid.test(id)) await call('status/' + id, { method: 'DELETE' }).catch(() => {})
}
export async function result(id: string) {
  if (!valid.test(id)) throw Error('Invalid job ID')
  const generation = (await call('status/' + id)).generations?.[0]
  if (!generation || generation.censored || generation.state === 'censored' || generation.state === 'faulted')
    throw Error('No usable image returned. Try another description.')
  const src = generation.img
  if (typeof src !== 'string' || src.length > 12000000) throw Error('Unexpected image data.')
  let blob: Blob
  if (src.startsWith('https://')) {
    const url = new URL(src)
    if (!/\.(?:r2\.cloudflarestorage\.com|r2\.dev|aihorde\.net)$/.test(url.hostname))
      throw Error('Unrecognized image host.')
    const response = await fetch(url, {
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      redirect: 'error',
      signal: AbortSignal.timeout(30000),
    })
    if (!response.ok) throw Error('Image unavailable.')
    blob = await response.blob()
  } else {
    const bytes = Uint8Array.from(atob(src), (c) => c.charCodeAt(0))
    blob = new Blob([bytes], { type: 'image/webp' })
  }
  if (blob.size > 9000000) throw Error('Image exceeds the size limit.')
  return new File([blob], 'Calyx-dream.webp', { type: 'image/webp' })
}
