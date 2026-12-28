import { launched } from '../../app/landing/content'
import { isListed } from '../services/restaurants'

/**
 * Tutti i motori possono leggere tutto, comprese le AI. Bozze e demo si nascondono con "noindex":
 * se le bloccassimo qui, i motori non potrebbero nemmeno leggere quel divieto.
 */
export default defineEventHandler((event) => {
  const tenant = event.context.tenant
  if (tenant?.kind !== 'root' && tenant?.kind !== 'restaurant') throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  const listed = tenant.kind === 'root' ? launched : isListed(tenant.restaurant)
  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  return `User-agent: *\nDisallow:\n${listed ? `\nSitemap: ${getRequestURL(event).origin}/sitemap.xml\n` : ''}`
})
