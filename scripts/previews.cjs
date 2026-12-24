// Draws the pictures that message apps show for a link, and the site's icons.
// Start `npm run dev -- --port 5199`, then: node scripts/previews.cjs [words in the path, or places]
// Needs Playwright with Chromium.
const { chromium } = require('playwright')
const { mkdirSync, writeFileSync } = require('node:fs')
const { join } = require('node:path')
const site = process.env.SITE || 'http://localhost:5199/'
const out = join(__dirname, '../public')
const [part = 0, parts = 1] = (process.env.PART || '0/1').split('/').map(Number)
;(async () => {
  mkdirSync(join(out, 'previews'), { recursive: true })
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  page.on('pageerror', (e) => console.log('error', e.message))
  await page.route('**/blank', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: `<style>body{margin:0;background:#07060c;color:#fff8fa;overflow:hidden}canvas{position:absolute;inset:0;width:1200px;height:630px}
      #t{position:absolute;left:76px;top:0;height:560px;width:500px;display:flex;align-items:center;font:500 88px/.98 "Cormorant Garamond";text-wrap:balance;text-shadow:0 0 40px #07060c}
      #b{position:absolute;left:76px;bottom:54px;display:flex;align-items:center;gap:14px;font:500 38px "Cormorant Garamond";color:#ffc4d4}#b img{width:46px}</style>
      <canvas id=c></canvas><img id=e src="./calyx.svg" hidden style="position:absolute;right:92px;top:75px;width:480px;filter:drop-shadow(0 0 9px #ff8fb0) drop-shadow(0 0 34px #ff6f9a)"><div id=t></div><div id=b><img src="./calyx.svg">Calyx</div>`,
    }),
  )
  await page.goto(site + 'blank')
  const paths = await page.evaluate(async () => {
    const load = (m) => import(m)
    for (const f of ['cormorant-garamond/500.css']) await load('/node_modules/@fontsource/' + f)
    await load('/src/type-face.css')
    const [L, A, W, S, G] = await Promise.all(['light', 'assembly', 'words', 'share', 'garden'].map((m) => load('/src/' + m + '.ts')))
    await W.loadType()
    await document.fonts.load('500 88px "Cormorant Garamond"')
    window.kit = { L, A, W, S, G, letter: await load('/src/loveletter.ts'), wrapped: await load('/src/wrapped.ts'), arrangement: await load('/src/arrangement.ts') }
    window.stage = new L.Stage(document.getElementById('c'), A.emptyGeometry())
    return [S.front, ...S.previews].map((p) => p.path)
  })
  const wanted = paths.filter((p) => process.argv.slice(2).every((w) => p.includes(w))).filter((_, i) => i % parts === part)
  for (const path of wanted) {
    const file = await page.evaluate(async (path) => {
      const { A, W, S, G, letter, wrapped, arrangement } = kit
      const p = [S.front, ...S.previews].find((x) => x.path === path)
      const [kind, id] = path.split('/')
      document.getElementById('t').textContent = path ? p.title : 'A garden you can hold'
      document.getElementById('e').hidden = kind !== 'made'
      stage.dress(0)
      stage.cloud.rotation.set(0, 0, 0)
      // Paper, wax and petals read best at the size of a thumbnail.
      stage.setLook(kind === 'letter' || kind === 'bouquet' || kind === 'arranged' ? 'solid' : 'particles')
      const festive = { snowflake: 'winter', tree: 'christmas', bell: 'christmas', gift: 'christmas', 'candy-cane': 'christmas' }
      stage.setPlace(kind === 'letter' && festive[id] ? { backdrop: festive[id] } : {})
      const add = (act, seconds) => {
        stage.replace(A.emptyGeometry())
        stage.cloud.add(act.group)
        act.tick(seconds)
      }
      let view = 9.2
      if (kind === 'letter') {
        add(letter.loveLetter('rose', '', stage, id), 0.4)
        view = 6.1
      } else if (kind === 'bouquet') {
        add(wrapped.wrappedBouquet(id, 'For you', stage), 9)
        view = 8.9
      } else if (kind === 'arranged') {
        stage.replace(A.emptyGeometry())
        stage.cloud.add(await A.assembly(arrangement.initialBouquet(), stage))
      } else if (kind === 'made') {
        // It could be anything, so the picture gives nothing away.
        stage.replace(A.emptyGeometry())
      } else {
        const at = path === '' ? 0 : S.previews.filter((x) => x.path.startsWith('flower/')).findIndex((x) => x.path === path)
        stage.setSubject(p.title)
        stage.replace(G.grow(at))
        if (at === 6) view = 10.6
      }
      stage.uniforms.time.value = 5
      stage.resize(1200, 630, 1, view, kind === 'letter' ? 0.235 : 0.215, 0)
      stage.render()
      return S.pictureOf(p)
    }, path)
    await page.screenshot({ path: join(out, file), type: 'jpeg', quality: 86 })
  }
  if (!part && !process.argv[2]) {
    // The icon needs a solid ground: phones place it on any wallpaper.
    for (const [name, size] of [['apple-touch-icon', 180], ['icon-192', 192]]) {
      const icon = await browser.newPage({ viewport: { width: size, height: size } })
      await icon.route('**/blank', (r) => r.fulfill({ contentType: 'text/html', body: '<body style="margin:0;height:100vh;display:grid;place-items:center;background:radial-gradient(circle,#2b1420,#0b0710 78%)"><img src="./calyx.svg" style="width:80%;filter:drop-shadow(0 0 5px #ff8fb080)">' }))
      await icon.goto(site + 'blank')
      await icon.waitForTimeout(200)
      await icon.screenshot({ path: join(out, name + '.png') })
    }
  }
  if (!part && (!process.argv[2] || process.argv[2] === 'places')) {
    // Small pictures of the painted backgrounds, for their buttons.
    mkdirSync(join(out, 'places'), { recursive: true })
    for (const id of ['winter', 'christmas']) {
      const data = await page.evaluate(async (id) => {
        stage.dress(0)
        stage.replace(kit.A.emptyGeometry())
        stage.setLook('particles')
        stage.setPlace({ backdrop: id })
        stage.resize(520, 300, 1, 9, 0, 0)
        stage.render()
        const small = document.createElement('canvas')
        small.width = 260
        small.height = 150
        small.getContext('2d').drawImage(document.getElementById('c'), 0, 0, 260, 150)
        return small.toDataURL('image/webp', 0.82)
      }, id)
      writeFileSync(join(out, 'places', id + '.webp'), Buffer.from(data.split(',')[1], 'base64'))
    }
  }
  console.log(wanted.length, 'pictures')
  await browser.close()
})()
