// Draws the fixed prompts with the real Worker, once per model and seed, to
// compare reference pictures before choosing a model. Uses no Hugging Face runs.
// usage: node eval/pictures.mjs <worker>/picture <outdir> <klein|schnell> [seed] [first] [last]
import fs from 'node:fs'
import path from 'node:path'
const [, , url, out, model, seed = '7', first = '1', last = '12'] = process.argv
const { prompts } = JSON.parse(fs.readFileSync(new URL('./prompts.json', import.meta.url)))
fs.mkdirSync(out, { recursive: true })
for (const [i, text] of prompts.entries()) {
  if (i + 1 < +first || i + 1 > +last) continue
  const began = Date.now()
  const r = await fetch(url, { method: 'POST', headers: { origin: 'https://cardin-ia.github.io', 'content-type': 'application/json' }, body: JSON.stringify({ v: 1, text, seed: +seed, model }) })
  const name = String(i + 1).padStart(2, '0') + '-' + model + '-' + seed
  if (r.ok) fs.writeFileSync(path.join(out, name + '.' + r.headers.get('content-type').split('/')[1]), Buffer.from(await r.arrayBuffer()))
  console.log(name, r.status, ((Date.now() - began) / 1000).toFixed(1) + 's', r.ok ? r.headers.get('x-calyx-model') : (await r.text()).slice(0, 200))
}
