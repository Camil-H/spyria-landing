import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const pages = [
  { name: 'Home', path: '/', heading: 'Everyone works with agents. Rarely together.' },
  { name: 'Pricing', path: '/pricing', heading: 'Pricing' },
  { name: 'Terms', path: '/terms', heading: 'Spyria: Terms of Service' },
  { name: 'Privacy', path: '/privacy', heading: 'Spyria: Privacy Policy' },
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
  { name: 'Terms', path: '/terms' },
  { name: 'Privacy', path: '/privacy' },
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
    await expect(page.getByRole('heading', { level: 2, name: plan, exact: true })).toBeVisible()
  }
  await expect(page.getByText('$10', { exact: true })).toBeVisible()
  const historyRow = page.getByRole('row', { name: /Message history/ })
  await expect(historyRow.getByRole('cell')).toHaveText([
    'Starter90 days',
    'TeamUnlimited',
    'EnterpriseUnlimited, with retention settings',
  ])
  await expect(page.getByRole('link', { name: 'Start free' })).toHaveAttribute('href', 'https://app.spyria.dev/start')
  await expect(page.getByRole('link', { name: 'Start the Team trial' })).toHaveAttribute(
    'href',
    'https://app.spyria.dev/start?plan=team',
  )
  await expect(page.getByRole('link', { name: 'Contact us about Enterprise' })).toHaveAttribute(
    'href',
    'mailto:camil@spyria.dev',
  )
})

test('As a team lead planning agent work, I see the runtime hours Team includes and the price of each extra hour', async ({
  page,
}) => {
  await page.goto('/pricing')
  const runtimeHours = page.getByRole('region', { name: 'Runtime hours on Team' })
  await expect(runtimeHours.getByRole('row', { name: /^Small/ }).getByRole('cell')).toHaveText(['40 hours', '$0.25'])
  await expect(runtimeHours.getByRole('row', { name: /^Medium/ }).getByRole('cell')).toHaveText(['20 hours', '$0.45'])
  await expect(runtimeHours.getByRole('row', { name: /^Large/ }).getByRole('cell')).toHaveText(['5 hours', '$0.85'])
})

test('As a visitor, I reach the Terms of Service and the Privacy Policy from the footer of any page', async ({
  page,
}) => {
  await page.goto('/pricing')
  const legal = page.getByRole('navigation', { name: 'Legal' })
  await legal.getByRole('link', { name: 'Terms of Service' }).click()
  await expect(page).toHaveURL(/\/terms$/)
  await expect(page.getByRole('heading', { level: 2, name: '1. ACCEPTANCE OF THE TERMS' })).toBeVisible()
  await legal.getByRole('link', { name: 'Privacy Policy' }).click()
  await expect(page).toHaveURL(/\/privacy$/)
  await expect(page.getByRole('heading', { level: 2, name: '7. YOUR CALIFORNIA PRIVACY RIGHTS' })).toBeVisible()
})

test('As Microsoft Entra, I find the app registration that spyria.dev publishes, as JSON', async ({ page }) => {
  const response = await page.request.get('/.well-known/microsoft-identity-association.json')
  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toContain('application/json')
  expect(await response.json()).toEqual({
    associatedApplications: [{ applicationId: 'a78cafc1-53b6-4c62-a75b-9702a286d135' }],
  })
})

test('As a visitor on any browser, the site serves its icon as ICO, PNG and SVG', async ({ page }) => {
  for (const [path, contentType] of [
    ['/favicon.ico', /image\/(x-icon|vnd\.microsoft\.icon)/],
    ['/favicon.svg', /image\/svg\+xml/],
    ['/apple-touch-icon.png', /image\/png/],
    ['/icon-192.png', /image\/png/],
    ['/icon-512.png', /image\/png/],
  ] as const) {
    const response = await page.request.get(path)
    expect(response.status(), path).toBe(200)
    expect(response.headers()['content-type'], path).toMatch(contentType)
  }
  await page.goto('/')
  await expect(page.locator('link[rel="icon"][href="/favicon.ico"]')).toHaveCount(1)
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute('href', '/apple-touch-icon.png')
})

test('As a member, I open the app from the header of every page', async ({ page }) => {
  for (const path of ['/', '/pricing', '/terms']) {
    await page.goto(path)
    await expect(
      page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Open App' }),
    ).toHaveAttribute('href', 'https://app.spyria.dev')
  }
})

test('As a visitor, I find no link to the source code or the license in the header and footer', async ({ page }) => {
  await page.goto('/')
  await expect(
    page.locator('header a[href*="github.com"], footer a[href*="github.com"], footer a[href*="license" i]'),
  ).toHaveCount(0)
})
