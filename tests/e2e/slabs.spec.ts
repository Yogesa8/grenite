import { test, expect } from './fixtures'

test.describe('Interactive Slab Explorer', () => {
  test('zooms, pans with keys, resets and switches bookmatch modes', async ({ page }) => {
    await page.goto('/slabs/ts-cg-2417-a')
    const controls = page.getByRole('group', { name: 'Zoom controls' })
    const zoom = controls.locator('[aria-live="polite"]')
    await expect(zoom).toHaveText('1.0×')
    await controls.getByRole('button', { name: 'Zoom in', exact: true }).click()
    await expect(zoom).toHaveText('1.5×')
    await controls.getByRole('button', { name: 'Zoom in', exact: true }).click()
    await expect(zoom).not.toHaveText('1.5×')
    await controls.getByRole('button', { name: 'Reset view' }).click()
    await expect(zoom).toHaveText('1.0×')
    // Keyboard: + zooms, 0 resets.
    await page.getByRole('group', { name: /single slab/ }).focus()
    await page.keyboard.press('+')
    await expect(zoom).not.toHaveText('1.0×')
    await page.keyboard.press('0')
    await expect(zoom).toHaveText('1.0×')

    const modes = page.getByRole('group', { name: 'Composition' })
    await modes.getByRole('button', { name: /Bookmatch/ }).click()
    await expect(modes.getByRole('button', { name: /Bookmatch/ })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('group', { name: /bookmatched pair/ })).toBeVisible()
    await modes.getByRole('button', { name: /4-way/ }).click()
    await expect(page.getByRole('group', { name: /four-way bookmatch/ })).toBeVisible()

    // A vein note zooms to its spot.
    await modes.getByRole('button', { name: 'Single slab' }).click()
    await page.getByRole('button', { name: /^Zoom to / }).first().click()
    await expect(zoom).not.toHaveText('1.0×')
  })

  test('slab inventory opens the explorer in a dialog', async ({ page }) => {
    await page.goto('/slabs')
    await page.getByRole('button', { name: /^Explore slab / }).first().click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('group', { name: 'Zoom controls' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })
})

test.describe('Materials, colours and projects', () => {
  test('material compare limits to three and builds a table', async ({ page }) => {
    await page.goto('/materials/compare')
    const region = page.getByRole('region', { name: /Comparison table/ })
    await expect(region).toBeVisible()
    const choose = page.locator('section[aria-labelledby="choose"]')
    for (const name of ['Marble', 'Granite', 'Quartzite', 'Onyx', 'Travertine', 'Limestone']) {
      const b = choose.getByRole('button', { name, exact: true })
      if ((await b.getAttribute('aria-pressed')) === 'false' && (await b.isEnabled())) await b.click()
    }
    await expect(choose.getByRole('button', { pressed: true })).toHaveCount(3)
    await expect(page.getByText(/Maximum of three reached/)).toBeVisible()
  })

  test('colour moodboard filters matching stones', async ({ page }) => {
    await page.goto('/colours')
    const status = page.getByRole('status').filter({ hasText: /shown/ })
    const before = await status.innerText()
    await page.getByRole('button', { name: /^Black/ }).first().click()
    await expect(page).toHaveURL(/colour=black/)
    await expect(page.getByRole('heading', { name: 'Black stones' })).toBeVisible()
    await expect(status).not.toHaveText(before)
  })

  test('project gallery filters by category and opens the lightbox', async ({ page }) => {
    await page.goto('/projects')
    const filters = page.getByRole('list', { name: 'Filter projects by category' })
    await filters.getByRole('button').nth(1).click()
    await expect(page.getByRole('status').filter({ hasText: /project/ })).toContainText(' in ')
    await page.locator('main a[href^="/projects/"]').first().click()
    await page.getByRole('button', { name: /full screen$/ }).first().click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()
  })
})
