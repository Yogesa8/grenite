import { test, expect } from './fixtures'

test.describe('desktop navigation', () => {
  test('dropdown menus open on click, close on Escape (restoring focus) and on outside click', async ({ page }) => {
    await page.goto('/about')
    const nav = page.getByRole('navigation', { name: 'Main' })
    for (const name of ['Products', 'Materials', 'Slabs', 'Colours', 'Project Gallery']) {
      const trigger = nav.getByRole('button', { name, exact: true })
      await trigger.click()
      await expect(trigger).toHaveAttribute('aria-expanded', 'true')
      await page.keyboard.press('Escape')
      await expect(trigger).toHaveAttribute('aria-expanded', 'false')
      await expect(trigger).toBeFocused()
    }
    const products = nav.getByRole('button', { name: 'Products', exact: true })
    await products.click()
    await expect(products).toHaveAttribute('aria-expanded', 'true')
    await page.mouse.click(700, 850)
    await expect(products).toHaveAttribute('aria-expanded', 'false')
  })

  test('mega menu links open the correctly filtered catalogue', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: 'Products', exact: true }).click()
    await page.locator('#nav-panel-products').getByRole('link', { name: /Granite/ }).click()
    await expect(page).toHaveURL(/\/products\?material=granite/)
  })

  test('colour menu shows stone swatches and links to the colour page', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: 'Colours', exact: true }).click()
    const panel = page.locator('#nav-panel-colours')
    await expect(panel.locator('img')).toHaveCount(8)
    await panel.getByRole('link', { name: 'Green' }).click()
    await expect(page).toHaveURL(/\/colours\?colour=green/)
  })

  test('keyboard: ArrowDown opens a dropdown and moves focus into it', async ({ page }) => {
    await page.goto('/')
    const trigger = page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: 'Slabs', exact: true })
    await trigger.focus()
    await page.keyboard.press('ArrowDown')
    await expect(page.locator('#nav-panel-slabs a').first()).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(page.locator('#nav-panel-slabs a').nth(1)).toBeFocused()
  })

  test('active route is highlighted', async ({ page }) => {
    await page.goto('/projects')
    await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: 'Project Gallery' })).toHaveAttribute('aria-current', 'page')
    await page.goto('/about')
    await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'About Us' })).toHaveAttribute('aria-current', 'page')
  })

  test('header becomes solid after scrolling on the home page', async ({ page }) => {
    await page.goto('/')
    const header = page.locator('header').first()
    await expect(header).toHaveClass(/bg-transparent/)
    await page.mouse.wheel(0, 900)
    await expect(header).not.toHaveClass(/bg-transparent/)
  })

  test('browser back and forward navigation work', async ({ page }) => {
    await page.goto('/')
    await page.goto('/materials')
    await page.goto('/projects')
    await page.goBack()
    await expect(page).toHaveURL(/\/materials$/)
    await page.goBack()
    await expect(page).toHaveURL(/\/$/)
    await page.goForward()
    await expect(page).toHaveURL(/\/materials$/)
    await expect(page.locator('h1').first()).toBeVisible()
  })
})

test.describe('global search', () => {
  test('live results, keyboard navigation and Enter navigates', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: /search/i }).first().click()
    const input = page.getByRole('combobox')
    await expect(input).toBeFocused()
    await input.fill('nero')
    await expect(page.getByRole('option').first()).toContainText('Nero Marquina')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/products\/nero-marquina/)
  })

  test('finds slabs, materials and projects; shows empty state; Escape closes; remembers recent searches', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('Control+k')
    const input = page.getByRole('combobox')
    await input.fill('bookmatched')
    await expect(page.getByRole('option').filter({ hasText: 'TS-' }).first()).toBeVisible()
    await input.fill('kitchen')
    await expect(page.getByRole('option').filter({ hasText: /Kitchen/ }).first()).toBeVisible()
    await input.fill('zzzz-no-stone')
    await expect(page.getByText(/Nothing found/)).toBeVisible()
    await input.fill('granite')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await page.keyboard.press('Control+k')
    await expect(page.getByRole('button', { name: 'granite', exact: true })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })
})
