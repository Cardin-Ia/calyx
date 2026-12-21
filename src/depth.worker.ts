import loader from '../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.mjs?url'
import { env, InferenceSession, Tensor } from 'onnxruntime-web/wasm'
import runtime from '../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm?url'
import weights from './depth.onnx?url'

// The worker and both assets are served from the same Pages deployment.
// No pixels leave the tab. Single-threaded WASM needs no special COOP headers.
env.wasm.numThreads = 1
env.wasm.wasmPaths = {
  mjs: new URL(loader, self.location.href).href,
  wasm: new URL(runtime, self.location.href).href,
}
// Depth Anything V2 Small. Patch boundaries must be multiples of 14.
self.onmessage = async ({ data: { data, w, h } }) => {
  try {
    const model = await InferenceSession.create(new URL(weights, self.location.href).href, {
      executionProviders: ['wasm'],
    })
    const n = w * h,
      pixels = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      pixels[i] = (data[i * 4] / 255 - 0.485) / 0.229
      pixels[i + n] = (data[i * 4 + 1] / 255 - 0.456) / 0.224
      pixels[i + n * 2] = (data[i * 4 + 2] / 255 - 0.406) / 0.225
    }
    const out = await model.run({ [model.inputNames[0]]: new Tensor('float32', pixels, [1, 3, h, w]) })
    const result = out[model.outputNames[0]].data as Float32Array
    if (result.length !== n) throw Error('Unexpected output dimensions')
    self.postMessage(result)
  } catch (e) {
    console.warn('Depth estimation unavailable', e)
    self.postMessage(null)
  }
}
