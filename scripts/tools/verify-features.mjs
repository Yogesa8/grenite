// Scroll-captures the homepage feature sections at several scroll positions.
// Usage: node scripts/tools/verify-features.mjs <baseUrl> <outDir>
import { chromium } from '@playwright/test'
const [base = 'http://localhost:5173', out = '.'] = process.argv.slice(2)
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
await page.goto(base + '/', { waitUntil: 'networkidle' })

async function topOf(sel) {
  return page.evaluate((s) => document.querySelector(s).getBoundingClientRect().top + window.scrollY, sel)
}
async function scrollTo(y) {
  await page.evaluate((y) => window.scrollTo(0, y), y)
  await page.waitForTimeout(700)
}

// Sketch → Space: slider value at several scroll offsets
const sketchTop = await topOf('section[aria-labelledby="sketch-title"]')
for (const [i, dy] of [0, 300, 600, 900, 1200].entries()) {
  await scrollTo(sketchTop + dy - 100)
  const v = await page.locator('section[aria-labelledby="sketch-title"] [role="slider"]').getAttribute('aria-valuenow')
  console.log(`sketch dy=${dy} slider=${v}`)
  await page.screenshot({ path: `${out}/sketch-${i}.png` })
}
// Manual drag after scrolling
const slider = page.locator('section[aria-labelledby="sketch-title"] [role="slider"]')
await slider.focus()
await page.keyboard.press('Home')
console.log('after Home key:', await slider.getAttribute('aria-valuenow'))

// Quarry → Masterpiece: horizontal track translate at several offsets
const craftTop = await topOf('#craft')
for (const [i, dy] of [0, 800, 1600, 2400, 3200].entries()) {
  await scrollTo(craftTop + dy)
  const tx = await page.evaluate(() => {
    const el = document.querySelector('#craft [data-track], #craft .will-change-transform') ?? document.querySelector('#craft')
    return getComputedStyle(el).transform
  })
  console.log(`craft dy=${dy} transform=${tx}`)
  await page.screenshot({ path: `${out}/craft-${i}.png` })
}

// Colour explorer: click swatches
const colourTop = await topOf('section[aria-labelledby="colour-title"]')
await scrollTo(colourTop - 60)
await page.screenshot({ path: `${out}/colour-0.png` })
const radios = page.locator('section[aria-labelledby="colour-title"] [role="radio"]')
await radios.nth(3).click()
await page.waitForTimeout(900)
console.log('colour status:', await page.locator('section[aria-labelledby="colour-title"] [role="status"]').innerText())
await page.screenshot({ path: `${out}/colour-1.png` })

console.log('ERRORS:', errors.length ? errors.join('\n') : 'none')
await browser.close()
