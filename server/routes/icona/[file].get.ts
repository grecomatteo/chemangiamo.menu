import { ICON_SIZES, restaurantIcon } from '../../services/icon'

/** Icona del locale: /icona/48.png per il browser, le altre per l'app dell'admin. */
export default defineEventHandler(async (event) => {
  const restaurant = requireRestaurant(event)
  const size = ICON_SIZES.find(size => `${size}.png` === getRouterParam(event, 'file'))
  if (!size) throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  const png = await restaurantIcon(restaurant, useRuntimeConfig(event).dataDir, size)
  // Senza versione si richiede ogni volta: chi installa l'app subito dopo aver caricato il logo deve ricevere quello nuovo.
  const cache = getQuery(event).v ? 'public, max-age=31536000, immutable' : 'no-cache'
  setResponseHeaders(event, { 'Content-Type': 'image/png', 'Cache-Control': cache })
  return png
})
