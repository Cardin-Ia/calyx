// Runs prompts through the real app and the real models, then photographs the
// result from four sides. Saves every attempt, including failures.
// usage: node eval/run.cjs <outdir> <attempt> "<prompt>" ...
const { chromium } = require('playwright'), fs = require('fs'), path = require('path')
const [, , out, attempt, ...prompts] = process.argv
const slug = (t) => t.replace(/[^a-z0-9]+/gi, '-').toLowerCase()
// SITE=<build folder> serves that build at the site's real address, so the
// Worker's origin check applies as it does for visitors. Models stay real.
const home = 'https://cardin-ia.github.io/calyx/', site = process.env.SITE
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', wasm: 'application/wasm', woff2: 'font/woff2', svg: 'image/svg+xml', png: 'image/png' }
const serve = (page) => page.route(home + '**', (route) => {
  const file = path.join(site, decodeURIComponent(new URL(route.request().url()).pathname.slice('/calyx/'.length)) || 'index.html')
  if (!path.resolve(file).startsWith(path.resolve(site)) || !fs.existsSync(file)) return route.fulfill({ status: 404 })
  return route.fulfill({ body: fs.readFileSync(file), contentType: types[file.split('.').pop()] ?? 'application/octet-stream' })
})
async function one(browser, prompt) {
  const dir = path.join(out, slug(prompt) + '--' + attempt), log = [], errors = []
  fs.mkdirSync(dir, { recursive: true })
  const page = await browser.newPage({ viewport: { width: 900, height: 900 } })
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  const record = { prompt, attempt: Number(attempt), started: new Date().toISOString() }
  try {
    if (site) await serve(page)
    // KEPT=<picture> carries on with a picture drawn earlier for this prompt, when
    // its 3D run was refused, instead of spending another drawing.
    if (process.env.KEPT) {
      record.kept = path.basename(path.dirname(process.env.KEPT)) + '/' + path.basename(process.env.KEPT)
      await page.route('**/picture', (r) => r.fulfill({ body: fs.readFileSync(process.env.KEPT), contentType: 'image/jpeg', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-expose-headers': '*' } }))
    }
    await page.goto(site ? home : process.env.APP || 'http://localhost:5173/'); await page.waitForTimeout(1200)
    await page.click('#create'); await page.fill('#description', prompt)
    // Create routes by itself; the AI 3D button forces it for subjects Calyx also has flowers for.
    await page.click(process.env.FORCE ? '#make-model' : '#generate')
    const until = async (test, ms) => {
      const end = Date.now() + ms; let last = ''
      while (Date.now() < end) {
        const s = await page.evaluate(() => ({ text: document.getElementById('maker-state').textContent, accept: !document.getElementById('maker-accept').hidden, failed: !document.getElementById('maker-retry').hidden, open: document.getElementById('designer').open, maker: !document.getElementById('maker').hidden }))
        if (s.text !== last) log.push([Math.round(performance.now() / 1000), (last = s.text)])
        if (test(s)) return s
        await page.waitForTimeout(300)
      }
      throw Error('timed out: ' + last)
    }
    let s = await until((s) => s.accept || s.failed || (!s.maker && !s.open), 100000)
    if (!s.accept) throw Error(s.failed ? s.text : 'Not routed to the 3D models')
    // Keep the picture now, so a run that stops at the 3D step still shows what was drawn.
    const keep = async () => {
    const drawn = await page.evaluate(async () => { const b = await (await fetch(document.getElementById('maker-picture').src)).blob(); return new Promise((f) => { const x = new FileReader(); x.onload = () => f({ type: b.type, data: x.result.split(',')[1] }); x.readAsDataURL(b) }) })
    fs.writeFileSync(path.join(dir, 'reference.' + (drawn.type.split('/')[1] || 'png')), Buffer.from(drawn.data, 'base64'))
    return drawn
    }
    let drawn = await keep()
    // LOOK=1 waits for someone to look at each picture, as a visitor would: write
    // "ok" to the file verdict to build it, or "redo" to press Draw another.
    if (process.env.LOOK) {
      const verdict = path.join(dir, 'verdict')
      record.rejected = 0
      for (;;) {
        const end = Date.now() + 15 * 60000
        while (!fs.existsSync(verdict) && Date.now() < end) await page.waitForTimeout(500)
        const say = fs.existsSync(verdict) ? fs.readFileSync(verdict, 'utf8').trim() : 'stop'
        fs.rmSync(verdict, { force: true })
        if (say === 'ok') break
        const file = path.join(dir, 'reference.' + (drawn.type.split('/')[1] || 'png'))
        fs.renameSync(file, file.replace('reference.', 'rejected-' + ++record.rejected + '.'))
        if (say !== 'redo') throw Error('Picture rejected')
        await page.click('#maker-redraw')
        await page.waitForTimeout(400)
        s = await until((s) => s.accept || s.failed, 100000)
        if (!s.accept) throw Error(s.text)
        drawn = await keep()
      }
    }
    if (process.env.PICTURE_ONLY) await page.locator('#maker').screenshot({ path: path.join(dir, 'panel.png') })
    else {
      await page.click('#maker-accept')
      s = await until((s) => s.failed || !s.open, 240000)
      // Free GPU time comes back bit by bit. For a short wait, do what a visitor
      // would: keep the picture on screen and press Try again when told to.
      for (let n = 0; s.failed && n < 3; n++) {
        const min = Number(/Try again in (\d+) min/.exec(s.text)?.[1])
        if (!min || min > 12) break
        record.waited = (record.waited ?? 0) + min
        await page.waitForTimeout(min * 60000 + 20000)
        await page.click('#maker-retry')
        await page.waitForTimeout(600)
        s = await until((s) => s.failed || !s.open, 240000)
      }
      if (s.failed) throw Error(s.text)
      await page.waitForTimeout(1500)
      await page.screenshot({ path: path.join(dir, 'app.png') })
      const made = await page.evaluate(() => new Promise((ok) => { const r = indexedDB.open('calyx-models', 1); r.onsuccess = () => { const q = r.result.transaction('models').objectStore('models').getAll(); q.onsuccess = async () => { const m = q.result.sort((a, b) => b.saved - a.saved)[0]; const b64 = (b) => new Promise((f) => { const x = new FileReader(); x.onload = () => f(x.result.split(',')[1]); x.readAsDataURL(b) }); ok({ ...m, glb: await b64(m.glb), picture: await b64(m.picture), type: m.picture.type }) } } }))
      fs.writeFileSync(path.join(dir, 'model.glb'), Buffer.from(made.glb, 'base64'))
      fs.writeFileSync(path.join(dir, 'reference.' + (made.type.split('/')[1] || 'png')), Buffer.from(made.picture, 'base64'))
      Object.assign(record, { imageSpace: made.imageSpace, imageSeed: made.imageSeed, meshSpace: made.meshSpace, meshSeed: made.meshSeed, seconds: made.seconds })
      await page.evaluate(() => window.calyxPose || 0)
    }
    record.ok = true
  } catch (e) { record.ok = false; record.error = String(e.message).slice(0, 400); await page.screenshot({ path: path.join(dir, 'failure.png') }).catch(() => {}) }
  Object.assign(record, { log, consoleErrors: errors })
  fs.writeFileSync(path.join(dir, 'run.json'), JSON.stringify(record, null, 1))
  console.log(record.ok ? 'OK  ' : 'FAIL', prompt, record.seconds ?? '', record.error ?? '', errors.length ? 'console errors: ' + errors.slice(0, 2).join(' | ') : '')
  await page.close()
}
;(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  for (const p of prompts) await one(browser, p)
  await browser.close()
})()
