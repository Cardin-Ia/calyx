import loader from '../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.mjs?url'
import { env, InferenceSession, Tensor } from 'onnxruntime-web/wasm'
import runtime from '../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm?url'
// The worker and both assets are served from the same Pages deployment.
// No pixels leave the tab. Single-threaded WASM needs no special COOP headers.
env.wasm.numThreads = 1
env.wasm.wasmPaths = {
  mjs: new URL(loader, self.location.href).href,
  wasm: new URL(runtime, self.location.href).href,
}
import vocabulary from './mini-vocab.txt?raw'
import weights from './mini.onnx?url'
import references from './botany.bin?url'
import profiles from './botany.json'
import traits from './traits.json'
import structures from './structures.json'
import themes from './themes.json'

const vocab = new Map(vocabulary.split(/\r?\n/).map((word, i) => [word, i]))
function tokens(text: string) {
  const ids = [101]
  for (const word of text
    .normalize('NFD')
    .toLowerCase()
    .replace(/\p{M}/gu, '')
    .match(/[a-z0-9]+|[^a-z0-9\s]/gu) ?? []) {
    const pieces: number[] = []
    let pos = 0
    while (pos < word.length) {
      let end = word.length
      for (; end > pos; end--) {
        const id = vocab.get((pos ? '##' : '') + word.slice(pos, end))
        if (id !== undefined) {
          pieces.push(id)
          break
        }
      }
      if (end === pos) {
        pieces.splice(0, pieces.length, 100)
        break
      }
      pos = end
    }
    ids.push(...pieces)
  }
  return [...ids.slice(0, 254), 102]
}

// MiniLM mean-pooling followed by kernel regression on botanical examples.
// Similar descriptions blend continuous shape measurements. An explicit
// species anchors the fit, while user-specified counts remain hard constraints.
self.onmessage = async ({ data }: MessageEvent<string>) => {
  try {
    const [model, bank] = await Promise.all([
      InferenceSession.create(new URL(weights, self.location.href).href, { executionProviders: ['wasm'] }),
      fetch(new URL(references, self.location.href))
        .then((r) => r.arrayBuffer())
        .then((b) => new Float32Array(b)),
    ])
    const ids = tokens(data.replace(/#[a-f0-9]{6}/gi, ''))
    const tensor = (a: number[]) => new Tensor('int64', BigInt64Array.from(a, BigInt), [1, a.length])
    const outputs = await model.run({
      input_ids: tensor(ids),
      attention_mask: tensor(ids.map(() => 1)),
      token_type_ids: tensor(ids.map(() => 0)),
    })
    const hidden = outputs.last_hidden_state.data as Float32Array
    const v = new Float32Array(384)
    for (let i = 0; i < hidden.length; i++) v[i % 384] += hidden[i]
    const length = Math.hypot(...v)
    const text = data
      .toLowerCase()
      .replace(/-/g, ' ')
      .replace(/lilies/g, 'lily')
      .replace(/peonies/g, 'peony')
      .replace(/daisies/g, 'daisy')
    const similarity = (id: number) => {
      let score = -1
      for (let j = 0; j < 3; j++) {
        let dot = 0
        for (let i = 0; i < 384; i++) dot += v[i] * bank[(id * 3 + j) * 384 + i]
        score = Math.max(score, dot / length)
      }
      return score
    }
    // A color name can itself be a plant. In “lavender daisy” or
    // “violet tulip”, keep the color modifier out of the species vote.
    const nouns = text.replace(
      /\b(lavender|rose|violet) (?=(?:daisy|tulip|lily|lotus|peony|orchid|poppy|rose|dahlia|iris)\b)/g,
      '',
    )
    const scores = profiles
      .map(([name], id) => {
        const score = similarity(id)
        const literal = new RegExp('\\b' + String(name).toLowerCase() + 's?\\b').test(nouns)
        return { score: score + (literal ? 0.46 + String(name).length * 0.005 : 0), id, literal }
      })
      .sort((a, b) => b.score - a.score)
    const best = scores[0]
    const mix = scores.slice(0, 5)
    const w = mix.map((s) => Math.exp((s.score - best.score) * 14))
    if (best.literal) w[0] = Math.min(w[0], Math.max(0.001, w.slice(1).reduce((a, b) => a + b) * 9))
    const total = w.reduce((a, b) => a + b)
    const shape = Array.from(
      { length: 8 },
      (_, i) => mix.reduce((sum, s, j) => sum + Number(profiles[s.id][2 + i]) * w[j], 0) / total,
    )
    if (best.literal) {
      shape[0] = Number(profiles[best.id][2])
      shape[1] = Number(profiles[best.id][3])
    }
    let fx = 0
    themes.forEach((_, i) => {
      if (similarity(profiles.length + i) > 0.62) fx |= 1 << i
    })
    let habit = 0
    let threshold = Math.max(0.37, best.score + 0.015)
    if (!best.literal)
      structures.forEach((_, i) => {
        const score = similarity(profiles.length + themes.length + i)
        if (score > threshold) {
          habit = i + 1
          threshold = score
        }
      })
    // A weak match is a blend, not a species identification.
    if (!best.literal && !habit && best.score < 0.5) habit = structures.length + 1
    // Regress each shape property independently. A novel plant can be
    // simultaneously needle-thin, deeply cupped and ruffled.
    const traitsAt = profiles.length + themes.length + structures.length
    const strengths = Object.fromEntries(
      traits.map(([name], i) => [name, Math.max(0, Math.min(1, (similarity(traitsAt + i) - 0.38) * 3.1))]),
    )
    const pull = (i: number, target: number, amount: number) => (shape[i] += (target - shape[i]) * amount)
    pull(3, 1.06, strengths.spikes)
    pull(3, 0.25, strengths.rounded)
    pull(6, 0.11, strengths.folds)
    pull(2, 1.08, strengths.cup)
    pull(2, 0.04, strengths.flat)
    pull(7, 0.68, strengths.curl)
    pull(5, 0.34, strengths.rays)
    pull(5, 1.55, strengths.broad)
    pull(1, 5.5, strengths.full)
    const twist = Number(strengths.spiral.toFixed(3))
    self.postMessage([best.id, ...shape.map((x) => Number(x.toFixed(3))), fx, habit, twist])
  } catch {
    self.postMessage(null)
  }
}
