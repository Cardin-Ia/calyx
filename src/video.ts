import type { Stage } from './light'

// A film of the scene, drawn one frame at a time on this device. Slow devices
// take longer and never drop a frame. The encoder is only loaded when used.
export type Reel = {
  stage: Stage
  width: number
  height: number
  // World height that fits the scene in this shape.
  field: number
  seconds: number
  // Move the scene on by dt and pose it for time t.
  pose(t: number, dt: number): void
  mark: boolean
  signal: AbortSignal
  view: HTMLCanvasElement
  progress(part: number): void
}
export const canFilm = () => typeof VideoEncoder === 'function'
const fps = 30

export async function film(o: Reel): Promise<File> {
  const { Output, Mp4OutputFormat, WebMOutputFormat, BufferTarget, CanvasSource, Quality, getFirstEncodableVideoCodec } = await import('mediabunny')
  const { width, height, stage } = o
  const quality = new Quality({ bitrate: Math.round(width * height * 7) })
  // H.264 in MP4 opens everywhere. The rest is for browsers that lack it.
  const mp4 = await getFirstEncodableVideoCodec(['avc'], { width, height, quality })
  const codec = mp4 ?? (await getFirstEncodableVideoCodec(['vp9', 'vp8'], { width, height, quality }))
  if (!codec) throw new Error('No video encoder')
  await document.fonts.load('500 40px "Cormorant Garamond"').catch(() => [])
  const ctx = o.view.getContext('2d', { alpha: false })!
  o.view.width = width
  o.view.height = height
  const target = new BufferTarget()
  const output = new Output({ format: mp4 ? new Mp4OutputFormat({ fastStart: 'in-memory' }) : new WebMOutputFormat(), target })
  const source = new CanvasSource(o.view, { codec, quality })
  output.addVideoTrack(source, { frameRate: fps })
  const { renderer, composite: c } = stage
  const canvas = renderer.domElement
  const letters = Math.max(width, height) / Math.max(canvas.clientWidth, canvas.clientHeight) / ((canvas.width / canvas.clientWidth) * 1.22)
  try {
    await output.start()
    stage.resize(width, height, 1, o.field)
    // Larger letters than in a picture, because small ones smear when compressed.
    c.cell.value.multiplyScalar(letters * 1.75).round()
    c.cell.value.set(Math.max(5, c.cell.value.x), Math.max(8, c.cell.value.y))
    const frames = Math.round(o.seconds * fps)
    for (let i = 0; i < frames; i++) {
      if (o.signal.aborted) throw new DOMException('Stopped', 'AbortError')
      o.pose(i / fps, i ? 1 / fps : 0)
      stage.render()
      if (renderer.getContext().isContextLost()) throw new Error('Graphics memory unavailable')
      ctx.drawImage(canvas, 0, 0, width, height)
      if (o.mark) {
        const unit = Math.min(width, height),
          base = height * 0.953
        ctx.textAlign = 'center'
        ctx.font = '500 ' + Math.round(unit * 0.036) + 'px "Cormorant Garamond", serif'
        ctx.fillStyle = '#ffc4d4b0'
        ctx.fillText('Calyx', width / 2, base)
        ctx.font = '500 ' + Math.round(unit * 0.021) + 'px "Cormorant Garamond", serif'
        ctx.letterSpacing = unit * 0.0008 + 'px'
        ctx.fillText('by Cardin Ia', width / 2, base + unit * 0.03)
        ctx.letterSpacing = '0px'
      }
      await source.add(i / fps, 1 / fps)
      o.progress((i + 1) / frames)
      // Let the page breathe, so Cancel works.
      if (i % 4 === 3) await new Promise((ok) => setTimeout(ok))
    }
    await output.finalize()
  } catch (error) {
    if (output.state !== 'finalized') await output.cancel().catch(() => {})
    throw error
  }
  const type = mp4 ? 'video/mp4' : 'video/webm'
  return new File([target.buffer!], 'Calyx.' + (mp4 ? 'mp4' : 'webm'), { type })
}
