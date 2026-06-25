// tools/filmstrip.mjs — capture a burst of frames from the LIVE running app so an
// animation can be observed as a sequence (not a single static screenshot).
// Drives the installed Microsoft Edge via playwright-core (no browser download).
//
// Usage:
//   node tools/filmstrip.mjs [url] [outDir] [frames] [intervalMs] [clickSelector]
// Example (capture the bat flight on Grade 7-9):
//   node tools/filmstrip.mjs "http://localhost:4499/?view=grade-7-9&theme=dark" ./_cap 14 90 ".is-live"
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const [, ,
  url = 'http://localhost:4499/?view=grade-7-9&theme=dark',
  outDir = './_cap',
  framesArg = '14',
  intervalArg = '90',
  clickSel = '.is-live',
  cx, cy, cw, ch, // optional clip region (small area = much faster screenshots → denser frames)
] = process.argv

const frames = parseInt(framesArg, 10)
const interval = parseInt(intervalArg, 10)
const clip = cx ? { x: +cx, y: +cy, width: +cw, height: +ch } : undefined
mkdirSync(outDir, { recursive: true })

const browser = await chromium.launch({ channel: 'msedge', headless: true })
const page = await browser.newPage({ viewport: { width: 1400, height: 820 } })
await page.goto(url, { waitUntil: 'networkidle' })
await page.waitForTimeout(1600) // settle + entrance + float start

if (clickSel && clickSel !== 'none') {
  await page.locator(clickSel).first()
    .click({ force: true, timeout: 4000 })
    .catch((e) => console.error('click failed:', e.message))
}

for (let i = 0; i < frames; i++) {
  await page.screenshot({ path: `${outDir}/f${String(i).padStart(2, '0')}.png`, clip })
  await page.waitForTimeout(interval)
}
await browser.close()
console.log(`captured ${frames} frames -> ${outDir}`)
