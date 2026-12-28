import type { H3Event } from 'h3'
import type { Restaurant } from '../services/restaurants'

export type Tenant =
  | { kind: 'root' }
  | { kind: 'restaurant', restaurant: Restaurant }
  | { kind: 'suspended' }
  | { kind: 'unknown' }

declare module 'h3' {
  interface H3EventContext { tenant?: Tenant }
}

/** Il ristorante del sottodominio. Ogni lettura e scrittura parte da qui, mai da un id arrivato dal browser. */
export function requireRestaurant(event: H3Event): Restaurant {
  const tenant = event.context.tenant
  if (tenant?.kind !== 'restaurant') throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  return tenant.restaurant
}
