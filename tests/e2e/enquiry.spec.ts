import { test, expect, clearStorage } from './fixtures'

test.describe('enquiry form', () => {
  test.beforeEach(async ({ page }) => clearStorage(page))

  test('header "Request a Quote" opens the modal with the request type preselected', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Request a Quote' }).first().click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.getByRole('heading', { name: 'Request Quote' })).toBeVisible()
    await expect(dialog.getByRole('radio', { name: 'Request Quote' })).toBeChecked()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })

  test('shows inline, accessible validation errors', async ({ page }) => {
    await page.goto('/contact')
    const form = page.locator('form').filter({ has: page.getByLabel(/Full name/) }).first()
    await form.getByRole('button', { name: /send enquiry|request|submit/i }).click()
    await expect(form.getByText('Please enter your full name')).toBeVisible()
    await expect(form.getByText('Please enter your email address')).toBeVisible()
    await expect(form.getByText(/confirm you agree/)).toBeVisible()
    await expect(form.getByLabel(/Full name/)).toHaveAttribute('aria-invalid', 'true')
    await form.getByLabel(/Email address/).fill('not-an-email')
    await form.getByLabel(/Phone number/).fill('123')
    await form.getByLabel(/Full name/).click()
    await expect(form.getByText('Please enter a valid email address')).toBeVisible()
    await expect(form.getByText(/valid phone number/)).toBeVisible()
  })

  test('demonstration submission: loading state, duplicate protection and honest success message', async ({ page }) => {
    await page.goto('/contact')
    const form = page.locator('form').filter({ has: page.getByLabel(/Full name/) }).first()
    await form.getByLabel(/Full name/).fill('Alex Example')
    await form.getByLabel(/Email address/).fill('alex@example.com')
    await form.getByLabel(/Phone number/).fill('+44 20 7946 0000')
    await form.getByLabel(/^City/).fill('London')
    await form.getByLabel(/I am a/).selectOption('architect')
    await form.getByLabel(/Project type/).selectOption('Kitchen')
    await form.getByLabel(/Message/).fill('Looking for a bookmatched island.')
    await form.getByRole('checkbox').check()
    const submit = form.getByRole('button', { name: /send enquiry|request/i }).last()
    await submit.click()
    await expect(form.getByRole('button', { name: /Submitting/ })).toBeDisabled()
    await expect(page.getByText('Saved as a demonstration enquiry')).toBeVisible()
    await expect(page.getByText(/no email was sent/i)).toBeVisible()
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('terrastone:demo-enquiries') ?? '[]'))
    expect(stored).toHaveLength(1)
    expect(stored[0]).toMatchObject({ fullName: 'Alex Example', demonstration: true })
  })
})

test.describe('newsletter', () => {
  test('validates and stores locally with an honest message', async ({ page }) => {
    await page.goto('/about')
    const form = page.getByRole('form', { name: 'Newsletter subscription' })
    await form.getByRole('button', { name: 'Subscribe' }).click()
    await expect(form.getByText('Please enter your email address')).toBeVisible()
    await form.getByLabel(/Journal/).fill('reader@example.com')
    await form.getByRole('button', { name: 'Subscribe' }).click()
    await expect(form.getByText(/Saved in this browser only/)).toBeVisible()
  })
})
