import { ICON_SIZES, restaurantIcon } from '../../services/icon'

/** Icona del locale: /icona/48.png per il browser, le altre per l'app dell'admin. */
export default defineEventHandler(async (event) => {
  const restaurant = requireRestaurant(event)
  const size = ICON_SIZES.find(size => `${size}.png` === getRouterParam(event, 'file'))
  if (!size) throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  const png = await restaurantIcon(restaurant, useRuntimeConfig(event).dataDir, size)
  setResponseHeaders(event, { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=3600' })
  return png
})
