import { test, expect, scrollThrough } from './fixtures'

test.use({ reducedMotion: 'reduce' })

test.describe('prefers-reduced-motion', () => {
  test('content is fully visible without animation and smooth scrolling is disabled', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced')
    await expect(page.locator('html')).not.toHaveClass(/lenis/)
    const h1 = page.locator('h1').first()
    await expect(h1).toBeVisible()
    // Line-reveal spans must not be left translated off-screen.
    const transforms = await page.$$eval('[data-line]', (els) => els.map((e) => getComputedStyle(e).transform))
    for (const t of transforms) expect(['none', 'matrix(1, 0, 0, 1, 0, 0)']).toContain(t)
    await scrollThrough(page)
    // No element remains clipped by a pending mask reveal.
    const hidden = await page.$$eval('main *', (els) => els.filter((e) => getComputedStyle(e).clipPath.startsWith('inset(100%')).length)
    expect(hidden).toBe(0)
  })
})
