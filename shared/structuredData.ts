import type { MenuItem, PublicMenu } from './types'

/** Dati strutturati (schema.org) dei menu: dicono a Google e agli altri motori cosa c'è nella pagina. */

const DIETS = { vegetariano: 'https://schema.org/VegetarianDiet', vegano: 'https://schema.org/VeganDiet' } as const

const dish = (item: MenuItem) => ({
  '@type': 'MenuItem',
  'name': item.name,
  'description': item.description || undefined,
  'offers': item.prices.length
    ? item.prices.map(({ label, cents }) => ({ '@type': 'Offer', 'name': label || undefined, 'price': (cents / 100).toFixed(2), 'priceCurrency': 'EUR' }))
    : undefined,
  'suitableForDiet': item.tags.includes('vegano') ? DIETS.vegano : item.tags.includes('vegetariano') ? DIETS.vegetariano : undefined,
})

/** Il locale. FoodEstablishment vale per tutti: ristoranti, bar, gelaterie. Gli orari sono testo libero, quindi restano fuori. */
export const venueData = ({ restaurant }: PublicMenu, origin: string) => ({
  '@context': 'https://schema.org',
  '@type': 'FoodEstablishment',
  '@id': `${origin}/#locale`,
  'name': restaurant.name,
  'description': restaurant.tagline || undefined,
  'url': `${origin}/`,
  'image': restaurant.cover ? `${origin}/media/foto/${restaurant.cover.id}-1600.webp` : undefined,
  'address': restaurant.address || undefined,
  'telephone': restaurant.phone || undefined,
  'sameAs': restaurant.instagram ? `https://www.instagram.com/${restaurant.instagram}/` : undefined,
  'hasMenu': `${origin}/menu`,
})

export const menuData = ({ restaurant, sections }: PublicMenu, origin: string) => ({
  '@context': 'https://schema.org',
  '@type': 'Menu',
  'name': `Menu di ${restaurant.name}`,
  'url': `${origin}/menu`,
  'inLanguage': 'it',
  'hasMenuSection': sections.map(section => ({
    '@type': 'MenuSection',
    'name': section.name,
    'description': section.description || undefined,
    'hasMenuItem': section.items.map(dish),
  })),
})
