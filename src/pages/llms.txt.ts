import type { APIRoute } from 'astro'
import { loadDocsPageLinkGroups } from '../docs/sidebar'
import { teamSeatPrice } from '../site'

const summary =
  'Spyria is a workspace where a team and its AI agents work in the same chats and channels, for engineering teams ' +
  "that want everyone to follow an agent's work, answer its questions and pick up where a colleague left off. " +
  "On Team and Enterprise, each agent chat gets its own runtime, on the prompting member's own model key; " +
  "on every plan, Claude Code and Codex run on a member's own laptop with their own subscription. The chat owner opens pull requests under their own GitHub account. " +
  'Anyone can start a workspace for free, and Admins can claim their domain and require single sign-on. ' +
  `Spyria has three plans: Starter, free for up to 5 members; Team, ${teamSeatPrice.currency} ${teamSeatPrice.monthly} per seat a month; and Enterprise, priced with each organization, with a dedicated install, a choice of region or self-hosting.`

async function docsPagesSections(siteOrigin: string): Promise<string[]> {
  return (await loadDocsPageLinkGroups()).map(({ title, links }) => {
    const lines = links.map(({ label, route }) => `- [${label}](${siteOrigin}${route}.md)`)
    return `## ${title}\n\n${lines.join('\n')}`
  })
}

function siteSection(siteOrigin: string): string {
  const links = [
    `- [Home](${siteOrigin}/): what Spyria is and how people and agents work together`,
    `- [Pricing](${siteOrigin}/pricing): the Starter, Team and Enterprise plans and what each includes`,
    `- [Terms of Service](${siteOrigin}/terms): the terms that govern the use of Spyria`,
    `- [Privacy Policy](${siteOrigin}/privacy): how Spyria handles personal information`,
  ]
  return `## Site\n\n${links.join('\n')}`
}

export const GET: APIRoute = async ({ site }) => {
  const siteOrigin = site?.origin ?? ''
  const llmsText = ['# Spyria', `> ${summary}`, siteSection(siteOrigin), ...(await docsPagesSections(siteOrigin))].join(
    '\n\n',
  )
  return new Response(`${llmsText}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
