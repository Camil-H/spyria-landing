import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { docsHomeRoute, docsPages } from '../src/docs/routes'

const siteOrigin = 'https://spyria.dev'
const docsRoutes = docsPages.map(({ route }) => route)

test('As a workspace member on Home, I follow Docs and land on the first Using Spyria page', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Docs', exact: true }).click()
  await expect(page).toHaveURL(new RegExp(`${docsHomeRoute}$`))
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Chats and sharing')
})

test('As a reader, I find Docs in the navigation of every page and it marks every docs page as current', async ({
  page,
}) => {
  for (const route of ['/', '/pricing', '/a-page-that-does-not-exist', ...docsRoutes]) {
    await page.goto(route)
    const docsLink = page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Docs', exact: true })
    await expect(docsLink, route).toHaveAttribute('href', docsHomeRoute)
    if (route.startsWith('/docs/')) await expect(docsLink, route).toHaveAttribute('aria-current', 'page')
    else await expect(docsLink, route).not.toHaveAttribute('aria-current')
  }
})

test('As an operator, I fetch /install and get the shell script as plain text', async ({ request }) => {
  const response = await request.get('/install')
  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toBe('text/plain; charset=utf-8')
  expect((await response.text()).startsWith('#!/bin/sh\n')).toBe(true)
})

test('As a workspace member, I find only the Using Spyria pages in the sidebar and open Agents from it', async ({
  page,
}) => {
  await page.goto(docsHomeRoute)
  const sidebar = page.getByRole('navigation', { name: 'Docs' })
  const sectionTitles = await sidebar.locator(':scope > div > p').allTextContents()
  expect(sectionTitles).toEqual(['Using Spyria'])
  await expect(sidebar.locator('a[href^="/docs/install"]')).toHaveCount(0)
  await sidebar.getByRole('link', { name: 'Agents', exact: true }).click()
  await expect(page).toHaveURL(/\/docs\/agents$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Agents')
  await expect(sidebar.getByRole('link', { name: 'Agents', exact: true })).toHaveAttribute('aria-current', 'page')
})

test('As a reader with an old link, I land on the page that now covers it', async ({ page }) => {
  const movedRoutes: [string, string][] = [
    ['/docs/install/machines', '/docs/machines'],
    ['/docs/administration', '/docs/agents'],
    ['/docs/install', '/pricing'],
    ['/docs/install/one-machine', '/pricing'],
    ['/docs/install/aws', '/pricing'],
    ['/docs/install/who-can-join', '/pricing'],
    ['/docs/who-can-join', '/pricing'],
  ]
  for (const [oldRoute, newRoute] of movedRoutes) {
    await page.goto(oldRoute)
    await expect(page, oldRoute).toHaveURL(new RegExp(`${newRoute}$`))
    await expect(page.getByRole('heading', { level: 1 }), oldRoute).toBeVisible()
  }
})

test('As a reader of Machines, I jump to one of its sections from the sidebar', async ({ page }) => {
  await page.goto('/docs/machines')
  const sections = page.getByRole('navigation', { name: 'Docs' }).getByRole('list', { name: 'On this page' })
  await expect(sections).toHaveCount(1)
  await sections.getByRole('link', { name: 'Removing a host' }).click()
  await expect(page).toHaveURL(/\/docs\/machines#removing-a-host$/)
  await expect(page.getByRole('heading', { level: 2, name: 'Removing a host' })).toBeInViewport()
})

test('As a reader, I find no link to GitHub and no "Edit on GitHub" on any docs page', async ({ page }) => {
  for (const route of docsRoutes) {
    await page.goto(route)
    await expect(page.locator('a[href*="github.com/Camil-H"]'), route).toHaveCount(0)
    await expect(page.getByRole('link', { name: 'Edit on GitHub' }), route).toHaveCount(0)
  }
})

test('As a reader of Machines, I see when the page last changed', async ({ page }) => {
  await page.goto('/docs/machines')
  await expect(page.getByRole('main').locator('footer time')).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}T/)
})

test('As a reader on a 360 px phone, I read every docs page without scrolling sideways', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  for (const route of docsRoutes) {
    await page.goto(route)
    await expect(page.getByRole('heading', { level: 1 }), route).toBeVisible()
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow, route).toBeLessThanOrEqual(0)
  }
})

test.describe('with JavaScript disabled', () => {
  test.use({ javaScriptEnabled: false })

  test('As a reader, I read every docs page without JavaScript', async ({ page }) => {
    for (const route of docsRoutes) {
      await page.goto(route)
      await expect(page.getByRole('heading', { level: 1 }), route).toBeVisible()
      expect((await page.getByRole('article').textContent())?.trim().length, route).toBeGreaterThan(200)
    }
  })
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`Every docs page has no serious or critical accessibility violation in ${colorScheme}`, async ({ page }) => {
    test.slow()
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    for (const route of docsRoutes) {
      await page.goto(route)
      const results = await new AxeBuilder({ page }).exclude('svg[aria-hidden="true"]').analyze()
      const blocking = results.violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')
      expect(
        blocking.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target.join(' ')).join(', ')}`),
        route,
      ).toEqual([])
    }
  })
}

test('As a crawler, I find every docs page in sitemap.xml and llms.txt, none with noindex, and the product pages with their Markdown twins', async ({
  page,
  request,
}) => {
  const sitemap = await (await request.get('/sitemap.xml')).text()
  const llmsText = await (await request.get('/llms.txt')).text()
  for (const route of docsRoutes) {
    expect(sitemap, route).toContain(`<loc>${siteOrigin}${route}</loc>`)
    await page.goto(route)
    await expect(page.locator('meta[name="robots"]'), route).toHaveCount(0)
  }
  for (const route of docsRoutes) {
    expect(llmsText, route).toContain(`(${siteOrigin}${route}.md)`)
    const twin = await request.get(`${route}.md`)
    expect(twin.status(), `${route}.md`).toBe(200)
    expect(twin.headers()['content-type'], `${route}.md`).toContain('text/markdown')
  }
})

test('As a coding agent, I read a docs page as Markdown with absolute links', async ({ request }) => {
  const markdown = await (await request.get('/docs/machines.md')).text()
  expect(markdown).toContain(`](${siteOrigin}/docs/agents)`)
  expect(markdown).not.toContain('github.com/Camil-H')
  expect(markdown).not.toMatch(/\]\(\.\.?\//)
})

test('As a visitor, the docs pages run within their Content-Security-Policy', async ({ page }) => {
  await page.addInitScript(() => {
    const reported = window as unknown as { cspViolations: string[] }
    reported.cspViolations = []
    document.addEventListener('securitypolicyviolation', (event) => {
      reported.cspViolations.push(`${event.violatedDirective} ${event.blockedURI}`)
    })
  })
  for (const route of docsRoutes) {
    await page.goto(route)
    await expect(page.getByRole('heading', { level: 1 }), route).toBeVisible()
    await page.waitForTimeout(200)
    expect(await page.evaluate(() => (window as unknown as { cspViolations: string[] }).cspViolations), route).toEqual(
      [],
    )
  }
  expect((await page.request.get(docsHomeRoute)).headers()['content-security-policy']).toContain("style-src 'self'")
})

test('As a visitor, no page links to /principles and /principles shows the 404 page', async ({ page }) => {
  for (const route of ['/', ...docsRoutes]) {
    await page.goto(route)
    await expect(page.locator('a[href^="/principles"]'), route).toHaveCount(0)
  }
  expect((await page.goto('/principles'))?.status()).toBe(404)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page does not exist')
})
