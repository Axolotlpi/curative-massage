import { test, expect } from '@playwright/test'

async function chooseAppointment(page, clientType = 'New client') {
  await page.goto('/book?treatment=swedish')
  await expect(page.getByRole('button', { name: /Swedish Massage/ })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: new RegExp(`^${clientType}`) }).click()
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  const dates = page.locator('button[aria-label]:not([disabled])').filter({ hasText: /^\d+$/ })
  if (await dates.count() === 0) await page.getByRole('button', { name: 'Next month' }).click()
  await dates.first().click()
  await page.getByRole('button', { name: /^\d+:\d+ [AP]M$/ }).first().click()
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
}

async function fillContact(page) {
  await page.getByLabel('Full name', { exact: true }).fill('Website Test')
  await page.getByLabel('Phone number', { exact: true }).fill('2105550100')
  await page.getByLabel('Email address', { exact: true }).fill('website-test@example.invalid')
}

async function fillIntake(page) {
  await fillContact(page)
  await page.getByLabel('Date of birth').fill('1990-01-01')
  await page.getByLabel('Emergency contact name').fill('Emergency Test')
  await page.getByLabel('Emergency contact phone').fill('2105550101')
  await page.getByRole('radio', { name: 'Medium', exact: true }).locator('..').click()
  await page.getByRole('checkbox', { name: 'I have read and agree to the statements above' }).locator('..').click()
  await page.getByLabel('Client signature').fill('Website Test')
}

test('intake can be reviewed after an unused allergy detail is hidden', async ({ page }) => {
  await page.goto('/intake')
  await fillIntake(page)
  await page.getByRole('radio', { name: 'Yes', exact: true }).locator('..').click()
  await page.locator('input[name="allergyItems"][value="Other"]').locator('..').click()
  await expect(page.getByLabel('Other sensitivity', { exact: true })).toBeVisible()
  await page.getByRole('radio', { name: 'No', exact: true }).locator('..').click()
  await page.getByRole('button', { name: 'Review intake', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Review intake', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Submission not connected' })).toBeDisabled()
  await expect(page.getByText('None', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Edit intake' }).click()
  await expect(page.getByLabel('Full name', { exact: true })).toHaveValue('Website Test')
})

test('intake has an independent shareable URL and does not require an appointment', async ({ page }) => {
  await page.goto('/intake')
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Client intake form', exact: true })).toBeVisible()
  await expect(page.getByLabel('Date of birth')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Health history' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Consent & acknowledgment' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Next month' })).toHaveCount(0)
  await expect(page.getByText(/preview only/i).first()).toBeVisible()
})

test('booking is clearly a preview and cannot falsely submit a request', async ({ page }) => {
  const posts = []
  page.on('request', (request) => { if (request.method() === 'POST') posts.push(request.url()) })
  await chooseAppointment(page, 'Returning client')
  await expect(page.getByLabel('Changes since your last visit')).toHaveCount(0)
  await expect(page.getByText(/preview only/i).first()).toBeVisible()
  await fillContact(page)
  await page.getByRole('button', { name: 'Review booking', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Submission not connected' })).toBeDisabled()
  await expect(page.getByRole('heading', { name: 'Request received' })).toHaveCount(0)
  expect(posts).toEqual([])
})

test('new clients can review a booking with contact details only', async ({ page }) => {
  await chooseAppointment(page)
  await expect(page.getByRole('heading', { name: 'Your details', exact: true })).toBeVisible()
  await expect(page.getByLabel('Date of birth')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Health history' })).toHaveCount(0)
  await expect(page.getByLabel('Changes since your last visit')).toHaveCount(0)
  await fillContact(page)
  await page.getByRole('button', { name: 'Review booking', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Review & confirm', exact: true })).toBeVisible()
  await expect(page.getByText('Website Test', { exact: true })).toBeVisible()
})
