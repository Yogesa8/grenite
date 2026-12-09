import { test as base, expect, type Page } from '@playwright/test'

/** Every test fails if the browser logs console errors or throws uncaught page errors. */
export const test = base.extend<{ consoleErrors: string[] }>({
  consoleErrors: [
    async ({ page }, use) => {
      const errors: string[] = []
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text())
      })
      page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
      await use(errors)
      expect(errors, 'browser console errors').toEqual([])
    },
    { auto: true },
  ],
})

export { expect }

/** Scrolls through the page so lazy images and scroll-triggered content load. */
export async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    const step = Math.max(300, window.innerHeight * 0.7)
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 90))
    }
    window.scrollTo(0, document.documentElement.scrollHeight)
    await new Promise((r) => setTimeout(r, 300))
  })
}

/** Returns <img> elements that failed to load (after they had a chance to). */
export async function brokenImages(page: Page): Promise<string[]> {
  await page.waitForTimeout(400)
  return page.evaluate(async () => {
    const imgs = Array.from(document.images).filter((i) => i.currentSrc || i.src)
    // Lazy images that never enter the viewport (e.g. inside a horizontal track) may never load: don't wait forever.
    const settle = (i: HTMLImageElement) => Promise.race([i.decode().catch(() => null), new Promise((r) => setTimeout(r, 4000))])
    await Promise.all(imgs.map((i) => (i.complete ? null : settle(i))))
    return imgs.filter((i) => i.complete && i.naturalWidth === 0 && (i.currentSrc || i.src)).map((i) => i.currentSrc || i.src)
  })
}

export async function hasHorizontalOverflow(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
}

export async function clearStorage(page: Page) {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('__cleared')) {
      localStorage.clear()
      sessionStorage.setItem('__cleared', '1')
    }
  })
}
