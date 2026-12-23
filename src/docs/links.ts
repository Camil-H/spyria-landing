import { posix } from 'node:path'
import { docsRouteOf } from './routes'

export interface DocsLinkContext {
  fromDocsPath: string
  siteOrigin?: string
}

export function rewriteDocsHref(href: string, { fromDocsPath, siteOrigin = '' }: DocsLinkContext): string {
  if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('//') || href.startsWith('#')) return href
  const [, linkPath = '', suffix = ''] = href.match(/^([^?#]*)(.*)$/) ?? []
  const docsPath = posix.normalize(posix.join(posix.dirname(fromDocsPath), linkPath))
  return siteOrigin + docsRouteOf(docsPath) + suffix
}
