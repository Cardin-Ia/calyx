import { picturePrompt } from '../../src/picture.ts'
import type { Env, Failure } from './providers.ts'

// Reference pictures from Workers AI. The wording around the description is
// fixed here, so this is not a general image service. On the Workers Free plan
// the allowance simply runs out; there is nothing to bill.
export const pictureModels = {
  // About 104 neurons for 1024 × 1024; steps are fixed by the service.
  klein: '@cf/black-forest-labs/flux-2-klein-4b',
  // About 58 neurons. Used only when the first is unavailable.
  schnell: '@cf/black-forest-labs/flux-1-schnell',
} as const
export type PictureModel = keyof typeof pictureModels
export const picturesOn = (env: Env) => !!env.AI && env.PICTURES_ENABLED !== 'false'
type Drawn = { ok: true; image: Uint8Array<ArrayBuffer>; type: string } | ({ ok: false } & Failure)

function input(model: PictureModel, prompt: string, seed: number) {
  // This one rejects a seed (error 5006), so its pictures cannot be repeated.
  if (model === 'schnell') return { prompt, steps: 8 }
  const form = new FormData()
  for (const [k, v] of Object.entries({ prompt, seed, width: 1024, height: 1024 })) form.append(k, String(v))
  const packed = new Response(form)
  return { multipart: { body: packed.body, contentType: packed.headers.get('content-type') } }
}
export function imageType(b: Uint8Array) {
  if (b[0] === 0xff && b[1] === 0xd8) return 'image/jpeg'
  if (b[0] === 0x89 && b[1] === 0x50) return 'image/png'
  if (b[0] === 0x52 && b[1] === 0x49 && b[8] === 0x57 && b[9] === 0x45) return 'image/webp'
}
export async function draw(model: PictureModel, text: string, seed: number, env: Env, signal: AbortSignal): Promise<Drawn> {
  try {
    const stopped = new Promise<never>((_, reject) => signal.addEventListener('abort', () => reject(Error('timeout')), { once: true }))
    const out = (await Promise.race([env.AI!.run(pictureModels[model], input(model, picturePrompt(text), seed)), stopped])) as { image?: unknown }
    if (typeof out?.image !== 'string') return { ok: false, kind: 'invalid' }
    const image = Uint8Array.from(atob(out.image), (c) => c.charCodeAt(0))
    const type = imageType(image)
    return type ? { ok: true, image, type } : { ok: false, kind: 'invalid' }
  } catch (e) {
    const message = String((e as Error)?.message ?? e)
    // Report the service's numeric code only, never the visitor's words.
    const status = Number(message.match(/\b[3-9]\d{3}\b/)?.[0]) || undefined
    if (/nsfw|flagged|safety|moderat/i.test(message)) return { ok: false, kind: 'refused', status }
    if (/neuron|allocation|quota|\b429\b|\b4006\b/i.test(message)) return { ok: false, kind: 'quota', status }
    return { ok: false, kind: 'transient', status }
  }
}
