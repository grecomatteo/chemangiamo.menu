import { iconVersion } from '../../services/icon'

/** L'admin installato sul telefono: nome e icona del locale, a schermo intero. Vale solo per /admin, non per il menu. */
export default defineEventHandler((event) => {
  const restaurant = requireRestaurant(event)
  const icon = (size: number, purpose: string) => ({
    src: `/icona/${size}.png?v=${iconVersion(restaurant)}`, sizes: `${size}x${size}`, type: 'image/png', purpose,
  })
  setResponseHeaders(event, { 'Content-Type': 'application/manifest+json', 'Cache-Control': 'no-cache' })
  return {
    id: '/admin',
    name: restaurant.name,
    short_name: restaurant.name,
    description: `Gestione del menu di ${restaurant.name}`,
    lang: 'it',
    start_url: '/admin',
    scope: '/admin',
    display: 'standalone',
    background_color: '#f5f4f1',
    theme_color: '#f5f4f1',
    icons: [icon(192, 'any'), icon(512, 'any'), icon(192, 'maskable'), icon(512, 'maskable')],
  }
})
