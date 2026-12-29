import { asc, eq } from 'drizzle-orm'
import { PLANS } from '../../shared/plans'
import type { AdminItem, AdminSection, Photo, PublicMenu } from '../../shared/types'
import type { Db } from '../db/client'
import { previewVersion } from './preview'
import { items, photos, restaurants, sections } from '../db/schema'

export type Restaurant = typeof restaurants.$inferSelect

export async function findRestaurant(db: Db, slug: string): Promise<Restaurant | undefined> {
  const [row] = await db.select().from(restaurants).where(eq(restaurants.slug, slug)).limit(1)
  return row
}

/** Se i motori di ricerca possono mostrarlo: solo i menu pubblicati, mai le demo. */
export function isListed({ slug, status }: Pick<Restaurant, 'slug' | 'status'>): boolean {
  return status === 'pubblicato' && !slug.startsWith('demo-')
}

async function photosById(db: Db, restaurantId: string): Promise<Map<string, Photo>> {
  const rows = await db.select({ id: photos.id, width: photos.width, height: photos.height, shape: photos.shape })
    .from(photos).where(eq(photos.restaurantId, restaurantId))
  return new Map(rows.map(photo => [photo.id, photo]))
}

/** Sezioni e piatti completi, compresi quelli nascosti. */
export async function loadSections(db: Db, restaurantId: string): Promise<AdminSection[]> {
  const [sectionRows, itemRows, photoMap] = await Promise.all([
    db.select().from(sections).where(eq(sections.restaurantId, restaurantId)).orderBy(asc(sections.position), asc(sections.id)),
    db.select().from(items).where(eq(items.restaurantId, restaurantId)).orderBy(asc(items.position), asc(items.id)),
    photosById(db, restaurantId),
  ])
  const bySection = new Map<string, AdminItem[]>()
  for (const row of itemRows) {
    const list = bySection.get(row.sectionId) ?? []
    list.push({
      id: row.id,
      sectionId: row.sectionId,
      name: row.name,
      description: row.description,
      prices: row.prices,
      allergens: row.allergens,
      tags: row.tags,
      soldOut: row.soldOut,
      visible: row.visible,
      photo: row.photoId ? photoMap.get(row.photoId) ?? null : null,
    })
    bySection.set(row.sectionId, list)
  }
  return sectionRows.map(({ id, name, description, visible }) => ({
    id, name, description, visible, items: bySection.get(id) ?? [],
  }))
}

export async function restaurantProfile(db: Db, restaurant: Restaurant): Promise<PublicMenu['restaurant']> {
  const photoMap = await photosById(db, restaurant.id)
  const photo = (id: string | null) => id ? photoMap.get(id) ?? null : null
  const { name, tagline, address, phone, hours, instagram, coverChargeCents, note } = restaurant
  return {
    name, tagline, address, phone, hours, instagram, coverChargeCents, note,
    logo: photo(restaurant.logoId),
    cover: photo(restaurant.coverId),
  }
}

/** Il menu come lo vede il cliente del ristorante: solo ciò che è visibile. */
export async function publicMenu(db: Db, restaurant: Restaurant): Promise<PublicMenu> {
  const [profile, all] = await Promise.all([restaurantProfile(db, restaurant), loadSections(db, restaurant.id)])
  return {
    restaurant: profile,
    template: restaurant.template,
    theme: restaurant.theme,
    signature: PLANS[restaurant.plan].signature,
    draft: !isListed(restaurant),
    preview: previewVersion(restaurant),
    sections: all.filter(section => section.visible).map(section => ({
      id: section.id,
      name: section.name,
      description: section.description,
      items: section.items.filter(item => item.visible).map(({ sectionId: _s, visible: _v, ...item }) => item),
    })).filter(section => section.items.length > 0),
  }
}
