import { test, expect, hasHorizontalOverflow, scrollThrough } from './fixtures'

test.describe('mobile', () => {
  test('menu opens, expands a dropdown, navigates and closes', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Open menu' }).click()
    const dialog = page.getByRole('dialog', { name: 'Menu' })
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: 'Products' }).click()
    await dialog.getByRole('link', { name: 'Travertine' }).click()
    await expect(page).toHaveURL(/material=travertine/)
    await expect(page.getByRole('dialog', { name: 'Menu' })).toHaveCount(0)
  })

  test('menu traps focus and closes with Escape', async ({ page }) => {
    await page.goto('/about')
    const opener = page.getByRole('button', { name: 'Open menu' })
    await opener.click()
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible()
    for (let i = 0; i < 30; i++) await page.keyboard.press('Tab')
    expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))).toBe(true)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog', { name: 'Menu' })).toHaveCount(0)
    await expect(opener).toBeFocused()
  })

  for (const path of ['/', '/products', '/products/taj-mahal', '/slabs', '/projects', '/visualizer', '/colours', '/materials/compare', '/contact', '/about', '/shortlist', '/compare']) {
    test(`${path} has no horizontal overflow`, async ({ page }) => {
      await page.goto(path)
      await expect(page.locator('h1').first()).toBeVisible()
      await scrollThrough(page)
      expect(await hasHorizontalOverflow(page)).toBe(false)
    })
  }
})
