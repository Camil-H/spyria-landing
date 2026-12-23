import { docsHomeRoute } from './docs/routes'

export const navigation = [
  { label: 'Docs', href: docsHomeRoute, currentFor: '/docs/' },
  { label: 'Pricing', href: '/pricing', currentFor: '/pricing' },
]

export const publishedPages = [
  { path: '/', sourceFiles: ['src/pages/index.astro', 'src/components/Transcript.astro'] },
  { path: '/pricing', sourceFiles: ['src/pages/pricing.astro'] },
]
