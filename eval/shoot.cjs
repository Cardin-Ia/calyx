// Renders GLBs with the real renderer (needs npm run dev) and tiles front,
// three-quarter, side and back into <name>-views.png beside each file.
// usage: node eval/shoot.cjs model.glb ...
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path')
const files = process.argv.slice(2)
;(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  await Promise.all(files.map(async (f) => {
    const p = await b.newPage({ viewport: { width: 480, height: 480 } })
    p.on('console', (m) => m.type() === 'error' && console.log(f, m.text())); p.on('pageerror', (e) => console.log(f, String(e)))
    await p.route((u) => u.pathname === '/model.glb', (r) => r.fulfill({ body: fs.readFileSync(f), contentType: 'model/gltf-binary' }))
    // The reference picture beside a model decides which side is the front.
    const picture = ['.jpeg', '.jpg', '.webp', '.png'].map((e) => f.replace(/(?:model)?\.glb$/, (m) => (m === 'model.glb' ? 'reference' : '-reference') + e)).find((x) => fs.existsSync(x))
    if (picture) await p.route((u) => u.pathname === '/picture', (r) => r.fulfill({ body: fs.readFileSync(picture), contentType: 'image/' + path.extname(picture).slice(1) }))
    await p.goto('' + (process.env.DEV || 'http://localhost:5173') + '/eval/preview.html?glb=/model.glb' + (picture ? '&pic=/picture' : '') + (process.env.Q || ''))
    await p.waitForFunction(() => window.ready, null, { timeout: 50000 }); console.log(path.basename(f), await p.evaluate(() => window.ready))
    const shots = []
    for (const a of [0, 45, 90, 180]) { await p.evaluate((a) => window.view(a * Math.PI / 180, 0.12), a); shots.push((await p.screenshot({ type: 'jpeg', quality: 92 })).toString('base64')) }
    await p.setViewportSize({ width: 1920, height: 480 })
    await p.setContent('<body style="margin:0;display:flex">' + shots.map((s) => `<img src="data:image/jpeg;base64,${s}">`).join(''))
    await p.screenshot({ path: f.replace(/\.glb$/, '-views.png') }); await p.close()
  }))
  await b.close()
})()
