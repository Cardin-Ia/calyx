import loader from '../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.mjs?url'
import { env, InferenceSession, Tensor } from 'onnxruntime-web/wasm'
import runtime from '../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm?url'
import weights from './u2netp.onnx?url'

// The worker and both assets are served from the same Pages deployment.
// No pixels leave the tab. Single-threaded WASM needs no special COOP headers.
env.wasm.numThreads = 1
env.wasm.wasmPaths = {
  mjs: new URL(loader, self.location.href).href,
  wasm: new URL(runtime, self.location.href).href,
}
let session: Promise<InferenceSession> | undefined
self.onmessage = async ({ data }: MessageEvent<Uint8ClampedArray>) => {
  try {
    session ??= InferenceSession.create(new URL(weights, self.location.href).href, {
      executionProviders: ['wasm'],
    })
    const model = await session
    const n = 320 * 320
    const rgb = new Float32Array(3 * n)
    let max = 1
    for (let i = 0; i < data.length; i += 4) max = Math.max(max, data[i], data[i + 1], data[i + 2])
    for (let i = 0; i < n; i++) {
      rgb[i] = (data[4 * i] / max - 0.485) / 0.229
      rgb[i + n] = (data[4 * i + 1] / max - 0.456) / 0.224
      rgb[i + 2 * n] = (data[4 * i + 2] / max - 0.406) / 0.225
    }
    const name = model.outputNames[0]
    const result = await model.run({ [model.inputNames[0]]: new Tensor('float32', rgb, [1, 3, 320, 320]) }, [
      name,
    ])
    const scores = result[name].data as Float32Array
    let lo = 1,
      hi = 0
    for (const score of scores) {
      lo = Math.min(lo, score)
      hi = Math.max(hi, score)
    }
    if (hi - lo < 0.08) throw Error('No clear subject')
    const mask = new Uint8ClampedArray(n)
    for (let i = 0; i < n; i++) mask[i] = (255 * (scores[i] - lo)) / (hi - lo)
    self.postMessage(mask)
  } catch {
    self.postMessage(null)
  }
}
