import { picturePrompt, plainPrompt } from './picture.ts'

// Draws a reference picture, then turns it into a textured mesh. The site's own
// Worker draws when there is one, which leaves the visitor's few daily Hugging
// Face runs for 3D shapes. Everything else runs on free Hugging Face Spaces.
// Endpoint names and arguments come from each Space's published schema.
export type Report = (text: string, fraction?: number) => void
export type Trouble = 'quota' | 'down' | 'cancelled' | 'refused' | 'bad'
export class SpaceError extends Error {
  kind: Trouble
  retry?: string
  constructor(kind: Trouble, message: string, retry?: string) {
    super(message)
    this.kind = kind
    this.retry = retry
  }
}
type Event = {
  type: string
  data?: unknown[]
  stage?: string
  position?: number
  title?: string
  message?: string
  progress_data?: { desc?: string | null; progress?: number | null; index?: number | null; length?: number | null }[]
}
export type Job = AsyncIterable<Event> & { cancel(): Promise<void> }
export type Session = { submit(endpoint: string, args: Record<string, unknown>): Job; close?(): void }
export type Connect = (space: string, token?: string) => Promise<Session>

export type ImageSpace = { id: string; name: string; endpoint: string; args: (prompt: string, seed: number) => Record<string, unknown> }
export const imageSpaces: ImageSpace[] = [
  {
    id: 'Tongyi-MAI/Z-Image-Turbo',
    name: 'Z-Image Turbo',
    endpoint: '/generate',
    args: (prompt, seed) => ({
      prompt,
      resolution: '1024x1024 ( 1:1 )',
      seed,
      steps: 8,
      shift: 3,
      random_seed: false,
      gallery_images: [],
    }),
  },
  {
    id: 'mrfakename/Z-Image-Turbo',
    name: 'Z-Image Turbo (mirror)',
    endpoint: '/generate_image',
    args: (prompt, seed) => ({
      prompt,
      height: 1024,
      width: 1024,
      num_inference_steps: 9,
      seed,
      randomize_seed: false,
    }),
  },
]
type Step = (endpoint: string, args: Record<string, unknown>, label: string, patience?: number) => Promise<unknown[]>
export type MeshSpace = { id: string; name: string; build: (step: Step, picture: Blob, seed: number) => Promise<unknown[]> }
// Picture to GLB in one short GPU reservation. Two reservations can strand a
// visitor halfway: the shape is paid for and there is no time left to export.
const single = (id: string, name: string): MeshSpace => ({
  id,
  name,
  build: (step, picture, seed) =>
    step(
      '/image_to_glb',
      { image: picture, seed, resolution: '1024', decimation_target: 200000, texture_size: 2048 },
      'Building the 3D model · about a minute',
    ),
})
const staged = (id: string, name: string): MeshSpace => ({
  id,
  name,
  async build(step, picture, seed) {
    await step('/start_session', {}, 'Starting', 30000)
    const cut = await step('/preprocess_image', { input: picture }, 'Separating the subject', 90000)
    await step('/image_to_3d', { image: cut[0], seed, resolution: '1024' }, 'Shaping the 3D model')
    return step('/extract_glb', { decimation_target: 200000, texture_size: 1024 }, 'Painting the surface')
  },
})
// Public copies of Microsoft's TRELLIS.2 (MIT). The official Space asks for
// more GPU time than free accounts may request. An owner's own duplicate of
// the first one can be put ahead of it with VITE_CALYX_3D_SPACE.
export function meshSpacesFor(own = import.meta.env?.VITE_CALYX_3D_SPACE as string | undefined): MeshSpace[] {
  const list = [single('Upsampler/trellis-2', 'TRELLIS.2 by Upsampler'), staged('cpuai/TRELLIS-2', 'TRELLIS.2 by cpuai')]
  return own && /^[\w.-]+\/[\w.-]+$/.test(own) ? [single(own, 'TRELLIS.2'), ...list] : list
}
export const meshSpaces = meshSpacesFor()
export function explain(error: unknown): SpaceError {
  if (error instanceof SpaceError) return error
  const e = (error ?? {}) as { message?: string; title?: string; name?: string }
  const text = [e.title, e.message ?? (typeof error === 'string' ? error : '')].filter(Boolean).join(' ')
  if (e.name === 'AbortError') return new SpaceError('cancelled', 'Cancelled.')
  if (/quota|runs limit|too many requests|\b429\b/i.test(text)) {
    // “0:00:00” means the service does not know, not that waiting is over.
    const wait = text.match(/try again in (?!0:00:00)(?:(\d+) days?,? )?(\d+):(\d\d)/i)
    const hours = wait ? Number(wait[1] ?? 0) * 24 + Number(wait[2]) : 0
    const minutes = wait ? Number(wait[3]) : 0
    const retry = !wait
      ? undefined
      : hours >= 23 && minutes >= 50
        ? 'in 24 hours'
        : hours
          ? 'in ' + hours + ' h ' + minutes + ' min'
          : 'in ' + Math.max(1, minutes) + ' min'
    // Free accounts have a daily count of runs as well as seconds. Older Spaces
    // report the count as “0s left. Try again in 0:00:00”.
    const runs = /runs limit|vs\.? 0s left\)?\.? try again in 0:00:00/i.test(text)
    const need = !runs && text.match(/(\d+)s requested vs\.? (\d+)s left/i)
    return new SpaceError(
      'quota',
      need
        ? 'Not enough free Hugging Face GPU time: this step reserves ' + need[1] + ' seconds and ' + need[2] + ' are left.'
        : runs
          ? 'You have used all your free Hugging Face runs for today. There are only a few each day.'
          : 'Your free Hugging Face GPU time is used up for now.',
      retry,
    )
  }
  if (/nsfw|safety|not allowed content|moderat/i.test(text))
    return new SpaceError('refused', 'The model declined this description.')
  if (/larger than the maximum|not found|404|50\d|config|sleep|paused|build|could not|connect|fetch|network|timed out|queue is full|expired|broken/i.test(text))
    return new SpaceError('down', 'This free service is not responding.')
  return new SpaceError('bad', 'The model stopped with an error.')
}
export const connectSpace: Connect = async (space, token) => {
  const { Client } = await import('@gradio/client')
  const options = { events: ['data', 'status'], ...(token ? { token } : {}) } as Parameters<typeof Client.connect>[1]
  return (await Client.connect(space, options)) as unknown as Session
}
function within<T>(work: Promise<T>, signal: AbortSignal, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const done = () => {
      clearTimeout(timer)
      signal.removeEventListener('abort', stop)
    }
    const quit = (error: unknown) => {
      done()
      reject(error)
    }
    const stop = () => quit(new SpaceError('cancelled', 'Cancelled.'))
    const timer = setTimeout(() => quit(new SpaceError('down', 'This free service is not responding.')), ms)
    signal.addEventListener('abort', stop)
    if (signal.aborted) stop()
    work.then((value) => {
      done()
      resolve(value)
    }, quit)
  })
}
export async function run(
  session: Session,
  endpoint: string,
  args: Record<string, unknown>,
  signal: AbortSignal,
  report: Report,
  label: string,
  patience = 180000,
) {
  signal.throwIfAborted?.()
  const job = session.submit(endpoint, args)
  let data: unknown[] | undefined
  const events = job[Symbol.asyncIterator]()
  try {
    for (;;) {
      const step = await within(events.next(), signal, patience)
      if (step.done) break
      const e = step.value
      if (e.type === 'data') data = e.data
      if (e.type !== 'status') continue
      if (e.stage === 'error') throw e
      if (e.stage === 'complete') {
        if (data) break
        continue
      }
      const p = e.progress_data?.[e.progress_data.length - 1]
      if (p) {
        const f = p.progress ?? (p.length ? (p.index ?? 0) / p.length : undefined)
        report(label + (p.desc ? ' · ' + p.desc.replace(/[<>]/g, '').slice(0, 60) : ''), f ?? undefined)
      } else if (e.position) report('Waiting in the free queue · ' + e.position + ' ahead')
      else report(label)
    }
  } catch (error) {
    void job.cancel().catch(() => {})
    throw explain(error)
  }
  if (!data) throw new SpaceError('bad', 'The model returned nothing.')
  return data
}
// Files may come only from the Space that produced them.
export function fileUrl(data: unknown, pattern?: RegExp): string | undefined {
  if (!data || typeof data !== 'object') return
  if (Array.isArray(data)) {
    for (const item of data) {
      const found = fileUrl(item, pattern)
      if (found) return found
    }
    return
  }
  const d = data as Record<string, unknown>
  if (typeof d.url === 'string') {
    try {
      const u = new URL(d.url)
      if (u.protocol === 'https:' && u.hostname.endsWith('.hf.space') && (!pattern || pattern.test(u.pathname))) return u.href
    } catch {
      return
    }
  }
  return fileUrl(d.image ?? d.value, pattern)
}
async function download(url: string, signal: AbortSignal, max: number, get: typeof fetch) {
  const response = await get(url, { signal, credentials: 'omit', referrerPolicy: 'no-referrer' })
  if (!response.ok) throw new SpaceError('down', 'The finished file could not be downloaded.')
  const blob = await response.blob()
  if (!blob.size || blob.size > max) throw new SpaceError('bad', 'The finished file is empty or too large.')
  return blob
}
export type Options = { token?: string; signal: AbortSignal; report: Report; connect?: Connect; fetch?: typeof fetch; pictures?: string }
const open = async (space: string, o: Options) => {
  o.report('Connecting to the model…')
  return within((o.connect ?? connectSpace)(space, o.token), o.signal, 45000).catch((e) => {
    throw explain(e)
  })
}
// Try the next copy only when a service is down. Quota, refusals and
// cancellation are the visitor's to see, not something to work around.
async function firstUp<S extends { id: string }, R>(spaces: S[], use: (space: S) => Promise<R>) {
  let last: SpaceError | undefined
  for (const space of spaces) {
    try {
      return await use(space)
    } catch (error) {
      last = explain(error)
      if (last.kind !== 'down') throw last
    }
  }
  throw last ?? new SpaceError('down', 'No free service is available.')
}
export type Picture = { blob: Blob; space: string; name: string; seed: number }
// The picture route lives beside the planner route on the same Worker.
export function pictureEndpoint(planner = import.meta.env?.VITE_CALYX_PLANNER_URL as string | undefined) {
  return planner && /^https:\/\/[^?#@]+\/plan$/.test(planner) ? planner.replace(/plan$/, 'picture') : undefined
}
async function workerPicture(url: string, text: string, seed: number, o: Options, second: boolean): Promise<Picture> {
  o.report('Drawing a reference picture')
  const stop = new AbortController()
  try {
    const get = async () => {
      const response = await (o.fetch ?? fetch)(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(second ? { v: 1, text: plainPrompt(text), seed, model: 'schnell' } : { v: 1, text: text.trim().slice(0, 1200), seed }),
        signal: stop.signal,
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
      })
      if (response.status === 422) throw new SpaceError('refused', 'The model declined this description.')
      if (response.status === 429) throw new SpaceError('quota', 'The shared picture allowance is used up for now.')
      if (!response.ok) throw new SpaceError('down', 'This free service is not responding.')
      const blob = await response.blob()
      if (!blob.type.startsWith('image/') || !blob.size || blob.size > 20e6) throw new SpaceError('bad', 'The model returned no picture.')
      const space = response.headers.get('x-calyx-model') ?? 'Cloudflare Workers AI'
      return { blob, space, name: 'FLUX on Cloudflare', seed }
    }
    return await within(get(), o.signal, 60000)
  } finally {
    stop.abort()
  }
}
// Each picture model has its own blind spots, so “Draw another” can ask for the
// second one. If only that one is unavailable, the first draws instead.
export async function drawPicture(text: string, seed: number, o: Options, second = false): Promise<Picture> {
  const url = 'pictures' in o ? o.pictures : pictureEndpoint()
  if (url)
    try {
      return await workerPicture(url, text, seed, o, second)
    } catch (error) {
      // The shared allowance and the visitor's own are separate, so when the
      // Worker cannot draw, the visitor's own run is used instead.
      const e = explain(error)
      if (e.kind === 'cancelled' || e.kind === 'refused') throw e
      if (second && e.kind !== 'quota') return drawPicture(text, seed, o)
    }
  return firstUp(imageSpaces, async (space) => {
    const session = await open(space.id, o)
    try {
      const data = await run(session, space.endpoint, space.args(picturePrompt(text), seed), o.signal, o.report, 'Drawing a reference picture', 90000)
      const url = fileUrl(data)
      if (!url) throw new SpaceError('bad', 'The model returned no picture.')
      const blob = await download(url, o.signal, 20e6, o.fetch ?? fetch)
      return { blob, space: space.id, name: space.name, seed }
    } finally {
      session.close?.()
    }
  })
}
export type Mesh3D = { blob: Blob; space: string; name: string; seed: number }
export function buildMesh(picture: Blob, seed: number, o: Options): Promise<Mesh3D> {
  return firstUp(meshSpaces, async (space) => {
    const session = await open(space.id, o)
    try {
      const step: Step = (endpoint, args, label, patience) => run(session, endpoint, args, o.signal, o.report, label, patience)
      const out = await space.build(step, picture, seed)
      const url = fileUrl(out, /\.glb$/i)
      if (!url) throw new SpaceError('bad', 'The model returned no 3D file.')
      o.report('Downloading the model…')
      const blob = await download(url, o.signal, 80e6, o.fetch ?? fetch)
      return { blob, space: space.id, name: space.name, seed }
    } finally {
      session.close?.()
    }
  })
}
