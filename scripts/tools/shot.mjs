// Dev helper: screenshot URLs and report console errors. Usage: node scripts/tools/shot.mjs <baseUrl> <outDir> <width> <path...>
import { chromium } from '@playwright/test'
const [base, out, width, ...paths] = process.argv.slice(2)
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: Number(width), height: 900 } })
const errors = []
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('pageerror', (e) => errors.push(String(e)))
for (const p of paths) {
  const [path, action] = p.split('@')
  await page.goto(base + path, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1800)
  if (action === 'full') {
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)) } window.scrollTo(0, 0) })
    await page.waitForTimeout(800)
  } else if (action) {
    await page.click(action).catch((e) => errors.push('click failed ' + action + ' ' + e.message))
    await page.waitForTimeout(900)
  }
  const name = (path.replace(/[^a-z0-9]+/gi, '_') || 'home') + (action ? '_' + action.replace(/[^a-z0-9]+/gi, '') : '')
  await page.screenshot({ path: `${out}/${name}-${width}.png`, fullPage: action === 'full' })
  console.log('shot', name, 'overflowX=', await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth))
}
console.log('ERRORS:', errors.length ? errors.join('\n') : 'none')
await browser.close()
