import { launched, sampleClients } from '../../app/landing/content'
import { isListed } from '../services/restaurants'

/** Le pagine da far trovare. Ogni locale ha la sua, sul suo indirizzo. Finché non c'è nulla da mostrare risponde 404. */
export default defineEventHandler((event) => {
  const tenant = event.context.tenant
  const pages = tenant?.kind === 'root' && launched
    ? ['/', '/template', ...(sampleClients ? [] : ['/clienti'])]
    : tenant?.kind === 'restaurant' && isListed(tenant.restaurant) ? ['/', '/menu'] : []
  if (!pages.length) throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  const { origin } = getRequestURL(event)
  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(page => `  <url><loc>${origin}${page}</loc></url>`).join('\n')}\n</urlset>\n`
})
