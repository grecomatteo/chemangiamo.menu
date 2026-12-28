import { matchHost } from '../../shared/tenant'
import { findRestaurant } from '../services/restaurants'

/** Riconosce il cliente dal sottodominio, prima di qualsiasi pagina o API. */
export default defineEventHandler(async (event) => {
  // Le chiamate interne di Nuxt durante il rendering ereditano il cliente già trovato.
  if (event.context.tenant || event.path.startsWith('/media/') || event.path === '/api/stato') return
  const match = matchHost(getRequestHeader(event, 'host'), useRuntimeConfig(event).rootDomain)
  if (match.kind !== 'restaurant') {
    event.context.tenant = match
    return
  }
  const restaurant = await findRestaurant(useDb(), match.slug)
  if (!restaurant) event.context.tenant = { kind: 'unknown' }
  else if (restaurant.status === 'sospeso') event.context.tenant = { kind: 'suspended' }
  else event.context.tenant = { kind: 'restaurant', restaurant }
})
