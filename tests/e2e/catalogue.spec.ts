import { readFileSync } from 'node:fs'
import { test, expect, clearStorage } from './fixtures'

const count = (page: import('@playwright/test').Page) => page.getByRole('status').filter({ hasText: 'Showing' }).first()

test.describe('Product catalogue', () => {
  test('filters sync to the URL and survive back navigation', async ({ page }) => {
    await page.goto('/products')
    await expect(count(page)).toContainText('of 37')
    await page.locator('aside label', { hasText: 'Granite' }).click()
    await expect(page).toHaveURL(/material=granite/)
    await expect(count(page)).toContainText('of 8')
    await page.locator('aside label', { hasText: /^Black/ }).click()
    await expect(page).toHaveURL(/colour=black/)
    await page.goBack()
    await expect(page).not.toHaveURL(/colour=black/)
    await expect(page).toHaveURL(/material=granite/)
  })

  test('search, empty state, clear all, sort and load more', async ({ page }) => {
    await page.goto('/products')
    await page.fill('#catalogue-search', 'galaxy')
    await expect(page).toHaveURL(/q=galaxy/)
    await expect(count(page)).toContainText('of 1')
    await page.getByRole('button', { name: 'Clear all', disabled: false }).first().click()
    await expect(count(page)).toContainText('of 37')

    await page.goto('/products?q=zzzz')
    await expect(page.getByText('No stones match these filters')).toBeVisible()

    await page.goto('/products?sort=name-desc&view=list')
    await expect(page.locator('main article h3').first()).toHaveText(/^(White Onyx|Verde)/)

    await page.goto('/products')
    await page.getByRole('button', { name: 'Load more' }).click()
    await expect(count(page)).toContainText('24 of 37')
  })
})

test.describe('Product detail', () => {
  test.beforeEach(({ page }) => clearStorage(page))

  test('spec PDF downloads and shortlist keeps the chosen finish', async ({ page }) => {
    await page.goto('/products/calacatta-gold')
    await page.getByText('Honed', { exact: true }).first().click()
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Download specification/ }).click()])
    expect(dl.suggestedFilename()).toBe('calacatta-gold-specification.pdf')
    expect(readFileSync(await dl.path()).subarray(0, 5).toString()).toBe('%PDF-')

    await page.getByRole('button', { name: 'Add to Shortlist' }).click()
    await expect(page.getByRole('link', { name: /Shortlist, 1 item/ })).toBeVisible()
    expect(await page.evaluate(() => localStorage.getItem('terrastone:shortlist'))).toContain('"finish":"honed"')
    await page.reload()
    await expect(page.getByRole('button', { name: 'Shortlisted' })).toBeVisible()
  })

  test('request sample pre-fills the enquiry', async ({ page }) => {
    await page.goto('/products/nero-marquina')
    await page.getByRole('button', { name: 'Request Sample' }).click()
    await expect(page.getByRole('dialog').getByText(/Nero Marquina \(Polished, 18mm\)/)).toBeVisible({ timeout: 10_000 })
  })

  test('unknown product shows a friendly not-found', async ({ page }) => {
    await page.goto('/products/not-a-stone')
    await expect(page.getByText('This stone is not in the collection')).toBeVisible()
  })
})
