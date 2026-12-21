// Builds one contact sheet from every attempt, passes and failures alike.
// usage: node eval/sheet.cjs <results.json> <out.png>
// results.json: { "attempts": [{ "prompt", "attempt", "result": "pass"|"fail"|"unfinished",
//   "note", "made", "reference", "views" }] } with file paths relative to it.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path')
const [, , source, out] = process.argv
const { attempts } = JSON.parse(fs.readFileSync(source)), { prompts } = JSON.parse(fs.readFileSync(path.join(__dirname, 'prompts.json')))
const safe = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => '&#' + c.charCodeAt(0) + ';')
const image = (f) => (f ? `<img height=250 src="data:image/${path.extname(f).slice(1).replace('jpg', 'jpeg')};base64,${fs.readFileSync(path.join(path.dirname(source), f)).toString('base64')}">` : '')
const done = attempts.filter((a) => a.result !== 'unfinished'), listed = prompts.filter((p) => done.some((a) => a.prompt === p))
const first = listed.filter((p) => done.find((a) => a.prompt === p).result === 'pass').length, ever = listed.filter((p) => done.some((a) => a.prompt === p && a.result === 'pass')).length
const left = prompts.filter((p) => !listed.includes(p))
const html = `<body style="margin:0;padding:28px;background:#141018;color:#f4e9ee;font:15px Arial;width:1500px"><h1 style="font-weight:400;margin:0 0 6px">Calyx 3D evaluation</h1><p style="opacity:.8">Fixed list: ${listed.length} of ${prompts.length} tested. Passed first try: ${first}. Passed after retries: ${ever}. Columns: reference picture, front, three-quarter, side, back.</p>` +
  attempts.map((a) => `<div style="display:flex;gap:14px;align-items:center;border-top:1px solid #443a48;padding:12px 0"><div style="width:230px"><b>${safe(a.prompt)} · attempt ${safe(a.attempt)}</b><p style="color:${a.result === 'pass' ? '#9be7a8' : '#ff9d9d'}">${safe(a.result).toUpperCase()}: ${safe(a.note)}</p><small style="opacity:.7">${safe(a.made)}</small></div>${image(a.reference)}${image(a.views)}</div>`).join('') +
  `<p style="border-top:1px solid #443a48;padding-top:14px"><b>Not tested:</b> ${left.map(safe).join(', ') || 'none'}</p>`
;(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1560, height: 600 } }); await p.setContent(html); await p.screenshot({ path: out, fullPage: true }); await b.close(); console.log(first, ever, listed.length) })()
