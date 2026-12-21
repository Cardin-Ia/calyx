import loader from '../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.mjs?url'
import { env, InferenceSession, Tensor } from 'onnxruntime-web/wasm'
import runtime from '../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm?url'
import weights from './vision.onnx?url'

// The worker and both assets are served from the same Pages deployment.
// No pixels leave the tab. Single-threaded WASM needs no special COOP headers.
env.wasm.numThreads = 1
env.wasm.wasmPaths = {
  mjs: new URL(loader, self.location.href).href,
  wasm: new URL(runtime, self.location.href).href,
}
import references from './vision.bin?url'

self.onmessage = async ({ data }: MessageEvent<Uint8ClampedArray>) => {
  try {
    const [model, bank] = await Promise.all([
      InferenceSession.create(new URL(weights, self.location.href).href, { executionProviders: ['wasm'] }),
      fetch(new URL(references, self.location.href))
        .then((r) => r.arrayBuffer())
        .then((b) => new Float32Array(b)),
    ])
    const size = 224 * 224
    const pixels = new Float32Array(size * 3)
    const mean = [0.48145466, 0.4578275, 0.40821073],
      std = [0.26862954, 0.26130258, 0.27577711]
    for (let c = 0; c < 3; c++)
      for (let j = 0; j < size; j++) pixels[c * size + j] = (data[4 * j + c] / 255 - mean[c]) / std[c]
    const result = await model.run({ pixel_values: new Tensor('float32', pixels, [1, 3, 224, 224]) })
    const image = result.image_embeds.data as Float32Array
    const length = Math.hypot(...image)
    if (!length || !Number.isFinite(length)) throw Error()
    const scores = Array.from(
      { length: bank.length / image.length },
      (_, i) => image.reduce((sum, x, j) => sum + x * bank[i * image.length + j], 0) / length,
    )
    self.postMessage(scores)
  } catch {
    self.postMessage(null)
  }
}
