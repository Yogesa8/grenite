import { test, expect, scrollThrough, brokenImages, hasHorizontalOverflow } from './fixtures'

const routes = [
  '/',
  '/products',
  '/products/calacatta-gold',
  '/materials',
  '/materials/marble',
  '/materials/compare',
  '/slabs',
  '/slabs/ts-cg-2417-a',
  '/colours',
  '/projects',
  '/projects/the-island-house-kitchen',
  '/visualizer',
  '/shortlist',
  '/compare',
  '/about',
  '/contact',
  '/privacy-policy',
  '/terms',
]

test.describe('all routes', () => {
  for (const path of routes) {
    test(`${path} loads directly with a unique title, an h1, no broken images and no overflow`, async ({ page }) => {
      const res = await page.goto(path)
      expect(res?.status()).toBe(200)
      await expect(page.locator('h1').first()).toBeVisible()
      await expect(page.getByRole('heading', { name: /page not found|lost/i })).toHaveCount(0)
      const title = await page.title()
      expect(title).toContain('TerraStone')
      await scrollThrough(page)
      expect(await brokenImages(page)).toEqual([])
      expect(await hasHorizontalOverflow(page)).toBe(false)
    })
  }

  test('page titles are unique', async ({ page }) => {
    const titles = new Map<string, string>()
    for (const path of routes) {
      await page.goto(path)
      await expect(page.locator('h1').first()).toBeVisible()
      const t = await page.title()
      expect(titles.has(t), `${path} shares its title with ${titles.get(t)}`).toBe(false)
      titles.set(t, path)
      expect(await page.locator('meta[name="description"]').getAttribute('content')).toBeTruthy()
    }
  })

  test('unknown routes render the hand-drawn 404 with a working Return Home button', async ({ page }) => {
    await page.goto('/this/does/not/exist')
    await expect(page.locator('h1')).toBeVisible()
    await page.getByRole('link', { name: /return home/i }).click()
    await expect(page).toHaveURL('/')
  })

  test('unknown product, slab, material and project slugs do not crash', async ({ page }) => {
    for (const path of ['/products/nope', '/slabs/nope', '/materials/nope', '/projects/nope']) {
      await page.goto(path)
      await expect(page.locator('h1').first()).toBeVisible()
      await expect(page.getByRole('link', { name: /home|back|browse|all/i }).first()).toBeVisible()
    }
  })

  test('internal links on key pages all resolve to real pages', async ({ page }) => {
    test.setTimeout(180_000)
    const seen = new Set<string>()
    for (const path of ['/', '/products', '/materials', '/slabs', '/projects', '/colours', '/about']) {
      await page.goto(path)
      await scrollThrough(page)
      const hrefs = await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href') ?? ''))
      for (const h of hrefs) {
        expect(h, `empty or placeholder href on ${path}`).not.toMatch(/^#?$/)
        if (h.startsWith('/')) seen.add(h.split('#')[0])
      }
    }
    for (const href of seen) {
      await page.goto(href)
      await expect(page.locator('h1').first(), href).toBeVisible()
      await expect(page.getByText(/page not found/i), `${href} is a broken link`).toHaveCount(0)
    }
  })
})
