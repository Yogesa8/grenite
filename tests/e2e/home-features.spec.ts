import type { Page } from '@playwright/test'
import { test, expect } from './fixtures'

async function scrollStep(page: Page, from: number, to: number, step = 250) {
  for (let y = from; y <= to; y += step) {
    await page.evaluate((y) => window.scrollTo(0, y), y)
    await page.waitForTimeout(120)
  }
  await page.waitForTimeout(600)
}

async function docTop(page: Page, sel: string) {
  await page.locator(sel).first().waitFor({ state: 'attached' })
  await page.waitForLoadState('networkidle')
  return page.evaluate((s) => document.querySelector(s)!.getBoundingClientRect().top + window.scrollY, sel)
}

test.describe('Homepage signature interactions', () => {
  test('Sketch to Space: scrolling reveals the finished room, then the slider is manual', async ({ page }) => {
    await page.goto('/')
    const section = 'section[aria-labelledby="sketch-title"]'
    const slider = page.locator(`${section} [role="slider"]`)
    const top = await docTop(page, section)
    await scrollStep(page, Math.max(0, top - 900), top - 200, 400)
    const start = Number(await slider.getAttribute('aria-valuenow'))
    await scrollStep(page, top - 200, top + 1600)
    const end = Number(await slider.getAttribute('aria-valuenow'))
    expect(start).toBeGreaterThan(80)
    expect(end).toBeLessThan(20)

    // Manual control takes over.
    await slider.focus()
    await page.keyboard.press('End')
    await expect(slider).toHaveAttribute('aria-valuenow', '100')
    await page.keyboard.press('ArrowLeft')
    await expect(slider).toHaveAttribute('aria-valuenow', /^9[0-9]$/)
    await page.mouse.wheel(0, 400)
    await page.waitForTimeout(500)
    await expect(slider).toHaveAttribute('aria-valuenow', /^9[0-9]$/)
  })

  test('Quarry to Masterpiece: vertical scroll drives a pinned horizontal journey', async ({ page }) => {
    await page.goto('/')
    const top = await docTop(page, '#craft')
    const trackX = () =>
      page.evaluate(() => {
        const s = document.querySelector('#craft')!
        const t = [...s.querySelectorAll('div')].filter((d) => d.scrollWidth > window.innerWidth * 1.5).at(-1)!
        return new DOMMatrix(getComputedStyle(t).transform).m41
      })
    await scrollStep(page, Math.max(0, top - 600), top, 300)
    expect(await trackX()).toBeGreaterThan(-50)
    await scrollStep(page, top, top + 1200, 300)
    const mid = await page.evaluate(() => Math.round(document.querySelector('#craft')!.getBoundingClientRect().top))
    expect(Math.abs(mid)).toBeLessThan(5) // still pinned
    expect(await trackX()).toBeLessThan(-600)
  })

  test('Colour explorer: picking a colour swaps the stone and its matches', async ({ page }) => {
    await page.goto('/')
    const section = page.locator('section[aria-labelledby="colour-title"]')
    await section.scrollIntoViewIfNeeded()
    const status = section.getByRole('status')
    const before = await status.innerText()
    await section.getByRole('radio', { name: /Black/ }).click()
    await expect(section.getByRole('radio', { name: /Black/ })).toHaveAttribute('aria-checked', 'true')
    await expect(status).not.toHaveText(before)
    await expect(status).toContainText(/Black/i)
  })
})
