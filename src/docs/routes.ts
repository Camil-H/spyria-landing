export interface DocsPage {
  docsPath: string
  route: string
}

export interface DocsSection {
  title: string
  pages: DocsPage[]
}

export const docsSections: DocsSection[] = [
  {
    title: 'Using Spyria',
    pages: [
      { docsPath: 'chats-and-sharing.md', route: '/docs/chats-and-sharing' },
      { docsPath: 'agents.md', route: '/docs/agents' },
      { docsPath: 'machines.md', route: '/docs/machines' },
      { docsPath: 'dev-mode.md', route: '/docs/dev-mode' },
    ],
  },
]

export const docsPages = docsSections.flatMap((section) => section.pages)

class NotAPublishedDocsPageError extends Error {}

export function isPublishedDocsPage(docsPath: string): boolean {
  return docsPages.some((page) => page.docsPath === docsPath)
}

export function docsRouteOf(docsPath: string): string {
  const docsPage = docsPages.find((page) => page.docsPath === docsPath)
  if (!docsPage)
    throw new NotAPublishedDocsPageError(`${docsPath} is not a published docs page, so the site has no page for it`)
  return docsPage.route
}

export const docsHomeRoute = '/docs/chats-and-sharing'

export const docsDirectory = 'src/content/docs'
