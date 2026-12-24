import { docsHomeRoute } from './docs/routes'

export const navigation = [
  { label: 'Docs', href: docsHomeRoute, currentFor: '/docs/' },
  { label: 'Pricing', href: '/pricing', currentFor: '/pricing' },
]

export const legalLinks = [
  { label: 'Terms of Service', href: '/terms' },
  { label: 'Privacy Policy', href: '/privacy' },
]

export const appLinks = {
  open: 'https://app.spyria.dev',
  start: 'https://app.spyria.dev/start',
  startTeamTrial: 'https://app.spyria.dev/start?plan=team',
  contact: 'mailto:camil@spyria.dev',
}

export const teamSeatPrice = { monthly: 10, yearly: 110, currency: 'USD' }

export const teamRuntimeHours = [
  { size: 'Small', includedHoursPerMonth: 50, pricePerExtraHour: 0.25 },
  { size: 'Medium', includedHoursPerMonth: 25, pricePerExtraHour: 0.45 },
  { size: 'Large', includedHoursPerMonth: 5, pricePerExtraHour: 0.85 },
]

export function formatDollars(amount: number): string {
  return `$${Number.isInteger(amount) ? amount : amount.toFixed(2)}`
}

export const publishedPages = [
  { path: '/', sourceFiles: ['src/pages/index.astro', 'src/components/Transcript.astro'] },
  { path: '/pricing', sourceFiles: ['src/pages/pricing.astro', 'src/site.ts'] },
  { path: '/terms', sourceFiles: ['src/content/legal/terms.md'] },
  { path: '/privacy', sourceFiles: ['src/content/legal/privacy.md'] },
]
