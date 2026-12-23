import { describe, expect, test } from 'bun:test'
import { rewriteDocsHref } from './links'

function rewrite(href: string, siteOrigin?: string) {
  return rewriteDocsHref(href, { fromDocsPath: 'machines.md', ...(siteOrigin ? { siteOrigin } : {}) })
}

describe('rewriteDocsHref', () => {
  test.each([
    ['./agents.md', '/docs/agents'],
    ['chats-and-sharing.md#external-guests', '/docs/chats-and-sharing#external-guests'],
    ['./dev-mode.md#quality-gates', '/docs/dev-mode#quality-gates'],
  ])('the docs page %s becomes the site page %s', (href, expected) => {
    expect(rewrite(href)).toBe(expected)
  })

  test.each([
    'https://console.cloud.google.com',
    'mailto:someone@example.com',
    '#removing-a-host',
    '//example.com/page',
  ])('leaves %s unchanged', (href) => {
    expect(rewrite(href)).toBe(href)
  })

  test('prefixes the site origin for Markdown twins', () => {
    expect(rewrite('./agents.md#budgets-and-usage', 'https://spyria.dev')).toBe(
      'https://spyria.dev/docs/agents#budgets-and-usage',
    )
  })

  test.each(['../guides/operations.md#the-host-command', './testing.md', '../../AGENTS.md'])(
    'refuses %s, which is not a published docs page',
    (href) => {
      expect(() => rewrite(href)).toThrow('is not a published docs page')
    },
  )
})
