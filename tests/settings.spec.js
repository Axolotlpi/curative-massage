import { test, expect } from '@playwright/test'

// These need a build with Sanity variables set (playwright.config.js does that).
// Every Sanity request is answered here, so no test touches the real project.
async function mockSanity(page, settings) {
  await page.route(/\.sanity\.io\//, (route) => {
    const isSettings = decodeURIComponent(route.request().url()).includes('siteSettings')
    const result = isSettings ? settings : [
      { id: 'swedish', title: 'Swedish Massage', description: 'Test', price: '$60–$135' },
      { id: 'sports', title: 'Sports', description: 'Test', price: '$XX–$XXX' },
    ]
    return route.fulfill({ json: { result, ms: 1, query: '' }, headers: { 'access-control-allow-origin': '*' } })
  })
}

async function openCalendar(page) {
  await page.goto('/book?treatment=swedish')
  await page.getByRole('button', { name: /^New client/ }).click()
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  await page.getByRole('button', { name: 'Next month' }).click()
}

test('contact details come from Sanity', async ({ page }) => {
  await mockSanity(page, { email: 'studio@example.invalid', phone: '(210) 555-0100', location: 'Test City' })
  await page.goto('/contact')
  await expect(page.getByRole('link', { name: 'studio@example.invalid' })).toHaveAttribute('href', 'mailto:studio@example.invalid')
  await expect(page.getByRole('link', { name: '(210) 555-0100' })).toHaveAttribute('href', 'tel:2105550100')
  await expect(page.getByText('Test City')).toBeVisible()
})

test('missing contact details are hidden, not faked', async ({ page }) => {
  await mockSanity(page, null)
  await page.goto('/contact')
  await expect(page.getByText('San Antonio, Texas')).toBeVisible()
  await expect(page.locator('a[href^="mailto:"], a[href^="tel:"]')).toHaveCount(0)
})

test('hours, days off and session lengths come from Sanity', async ({ page }) => {
  // Tuesdays only, 10:00 to 12:00, one session length; the second Tuesday next month is off.
  const now = new Date()
  const tuesdays = Array.from({ length: 31 }, (_, i) => new Date(Date.UTC(now.getFullYear(), now.getMonth() + 1, i + 1)))
    .filter((d) => d.getUTCDay() === 2 && d.getUTCMonth() === (now.getMonth() + 1) % 12)
  await mockSanity(page, {
    weeklyHours: [{ day: 2, open: '10:00', close: '12:00' }],
    blockedDates: [tuesdays[1].toISOString().slice(0, 10)],
    sessionLengths: [45],
    bookingWindowDays: 90,
  })
  await openCalendar(page)
  const open = page.locator('button[aria-label]:not([disabled])').filter({ hasText: /^\d+$/ })
  await expect(open).toHaveCount(tuesdays.length - 1)
  await open.last().click()
  await expect(page.getByRole('button', { name: /^\d+:\d+ [AP]M$/ })).toHaveText(['10:00 AM', '10:30 AM', '11:00 AM'])
})

test('site still works when Sanity is unreachable', async ({ page }) => {
  await page.route(/\.sanity\.io\//, (route) => route.abort())
  await openCalendar(page)
  await expect(page.locator('button[aria-label]:not([disabled])').filter({ hasText: /^\d+$/ }).first()).toBeVisible()
})

test('unfinished prices are hidden', async ({ page }) => {
  await mockSanity(page, null)
  await page.goto('/book')
  await expect(page.getByText('$60–$135')).toBeVisible()
  await expect(page.getByText(/XX/)).toHaveCount(0)
})

test('contact form cannot pretend to send while it is not connected', async ({ page }) => {
  await mockSanity(page, null)
  await page.goto('/contact')
  await expect(page.getByRole('button', { name: 'Submission not connected' })).toBeDisabled()
})
