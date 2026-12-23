import { getCollection } from 'astro:content'
import type { APIRoute, GetStaticPaths } from 'astro'
import { docsRouteOf, isPublishedDocsPage } from '../docs/routes'
import { markdownTwin } from '../docs/twins'

export const getStaticPaths = (async () => {
  const entries = await getCollection('docs', ({ id }) => isPublishedDocsPage(id))
  return entries.map((entry) => ({
    params: { path: docsRouteOf(entry.id).slice(1) },
    props: { docsPath: entry.id, markdown: entry.body ?? '' },
  }))
}) satisfies GetStaticPaths

export const GET: APIRoute = ({ props, site }) => {
  const twin = markdownTwin(props.markdown, {
    fromDocsPath: props.docsPath,
    siteOrigin: site?.origin ?? '',
  })
  return new Response(twin, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } })
}
