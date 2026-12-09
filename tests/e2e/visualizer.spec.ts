import { readFileSync } from 'node:fs'
import { test, expect, clearStorage } from './fixtures'

test.beforeEach(({ page }) => clearStorage(page))

test.describe('The Material Studio', () => {
  test('applies a stone to a surface and records it in the URL', async ({ page }) => {
    await page.goto('/visualizer')
    await expect(page.getByRole('tab', { name: /Kitchen/ })).toHaveAttribute('aria-selected', 'true')

    // Choose the floor via the pin on the picture, then a stone from the library.
    await page.getByRole('button', { name: 'Select the floor' }).click()
    await expect(page.getByRole('radio', { name: 'Floor' })).toHaveAttribute('aria-checked', 'true')
    await page.getByRole('button', { name: /^Nero Marquina,/ }).click()
    await expect(page).toHaveURL(/floor=nero-marquina/)
    await expect(page.getByRole('button', { name: /^Nero Marquina,/ })).toHaveAttribute('aria-pressed', 'true')

    // The link is the record: reload keeps the selection.
    await page.reload()
    await expect(page.getByRole('button', { name: /^Nero Marquina,/ })).toBeVisible()
    await page.getByRole('radio', { name: 'Floor' }).click()
    await expect(page.getByRole('button', { name: /^Nero Marquina,/ })).toHaveAttribute('aria-pressed', 'true')
  })

  test('switches rooms, compares against the original and A/B', async ({ page }) => {
    await page.goto('/visualizer')
    for (const name of ['Bathroom', 'Living Room', 'Hotel Lobby', 'Kitchen']) {
      await page.getByRole('tab', { name: new RegExp(name) }).click()
      await expect(page.getByRole('tab', { name: new RegExp(name) })).toHaveAttribute('aria-selected', 'true')
    }
    const compare = page.getByRole('group', { name: 'Compare' })
    await compare.getByRole('button', { name: 'Original' }).click()
    const slider = page.getByRole('slider').first()
    await expect(slider).toBeVisible()
    await slider.focus()
    await page.keyboard.press('ArrowRight')
    await expect(slider).not.toHaveAttribute('aria-valuenow', '50')

    await compare.getByRole('button', { name: 'A / B' }).click()
    await expect(page.getByText(/Left: .* · Right: /)).toBeVisible()
    await page.getByRole('button', { name: /^Calacatta Gold,/ }).click()
    await expect(page.getByText(/Right: Calacatta Gold/)).toBeVisible()
  })

  test('downloads a PNG, saves to the shortlist and opens a prefilled quote', async ({ page }) => {
    await page.goto('/visualizer')
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 20_000 }), page.getByRole('button', { name: 'Download PNG' }).click()])
    expect(dl.suggestedFilename()).toMatch(/\.png$/)
    const head = readFileSync(await dl.path()).subarray(0, 8)
    expect(head.subarray(1, 4).toString()).toBe('PNG')

    await page.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(page.getByRole('link', { name: /Shortlist, [1-9] items?/ })).toBeVisible()

    await page.getByRole('button', { name: 'Request quote' }).click()
    await expect(page.getByRole('dialog').locator('textarea').first()).toHaveValue(/Material Studio preview: Kitchen/, { timeout: 10_000 })
  })
})
