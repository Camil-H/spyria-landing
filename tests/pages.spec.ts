import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const pages = [
  { name: 'Home', path: '/', heading: 'Everyone works with agents. Rarely together.' },
  { name: 'Pricing', path: '/pricing', heading: 'Pricing' },
  { name: '404', path: '/a-page-that-does-not-exist', heading: 'This page does not exist' },
]

for (const { name, path, heading } of pages) {
  test(`As a visitor on a 360 px phone, I read ${name} without scrolling sideways`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 })
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(0)
  })
}

test('As a visitor on a missing page, I see the 404 page with a link to Home and none to a docs index', async ({
  page,
}) => {
  const response = await page.goto('/a-page-that-does-not-exist')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute('href', '/')
  await expect(page.getByRole('link', { name: 'Read the docs' })).toHaveCount(0)
})

test('As a visitor, the product docs outside the published pages are not served on the site and Home links to none of them', async ({
  page,
}) => {
  expect((await page.goto('/docs'))?.status()).toBe(404)
  expect((await page.goto('/docs/architecture/overview'))?.status()).toBe(404)
  expect((await page.request.get('/docs/architecture/overview.md')).status()).toBe(404)
  await page.goto('/')
  await expect(page.locator('a[href^="/docs"]:not(header a)')).toHaveCount(0)
})

for (const { name, path } of [
  { name: 'Home', path: '/' },
  { name: 'Pricing', path: '/pricing' },
])
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`${name} has no serious or critical accessibility violation in ${colorScheme}`, async ({ page }) => {
      test.slow()
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
      await page.goto(path)
      const results = await new AxeBuilder({ page }).exclude('svg[aria-hidden="true"]').analyze()
      const blocking = results.violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')
      expect(
        blocking.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target.join(' ')).join(', ')}`),
      ).toEqual([])
    })
  }

test('As a team lead comparing plans, I find the three plans, their prices and a way to ask about Enterprise', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Pricing' }).click()
  await expect(page).toHaveURL(/\/pricing$/)
  for (const plan of ['Starter', 'Team', 'Enterprise']) {
    await expect(page.getByRole('heading', { level: 2, name: plan })).toBeVisible()
  }
  await expect(page.getByText('$10', { exact: true })).toBeVisible()
  const historyRow = page.getByRole('row', { name: /Message history/ })
  await expect(historyRow.getByRole('cell')).toHaveText([
    'Starter90 days',
    'TeamUnlimited',
    'EnterpriseUnlimited, with retention settings',
  ])
  await expect(page.getByRole('link', { name: 'Contact us about Enterprise' })).toHaveAttribute(
    'href',
    'mailto:camil@spyria.dev',
  )
})

test('As a visitor, I find no link to the source code or the license in the header and footer', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('header a[href*="github.com"], footer a')).toHaveCount(0)
})
