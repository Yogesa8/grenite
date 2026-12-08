import { readFileSync } from 'node:fs'
import { test, expect, clearStorage } from './fixtures'

test.beforeEach(({ page }) => clearStorage(page))

test('shared shortlist link imports, exports CSV, compares and clears', async ({ page }) => {
  await page.goto('/shortlist?items=slab:ts-cg-2417-a,product:black-galaxy,product:calacatta-gold,product:nope')
  await expect(page).not.toHaveURL(/items=/)
  await expect(page.getByRole('link', { name: /Shortlist, 3 items/ })).toBeVisible()

  const [csv] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export as CSV' }).click()])
  expect(readFileSync(await csv.path(), 'utf8')).toContain('Black Galaxy')

  await page.getByLabel('Compare').first().check()
  await page.getByLabel('Compare').nth(1).check()
  await page.goto('/compare')
  await expect(page.locator('thead th')).toHaveCount(2)

  await page.goto('/shortlist')
  await page.getByRole('button', { name: 'Clear shortlist' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Clear all' }).click()
  await expect(page.getByText('Your shortlist is empty')).toBeVisible()
})

test('compare page accepts products from the URL', async ({ page }) => {
  await page.goto('/compare?products=calacatta-gold,black-galaxy')
  await expect(page.getByRole('table')).toContainText('Calacatta Gold')
  await expect(page.getByRole('table')).toContainText('Black Galaxy')
})
