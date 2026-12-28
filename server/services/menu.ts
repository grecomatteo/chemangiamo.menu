import { and, count, eq, max } from 'drizzle-orm'
import type { ImportInput, ItemInput, RestaurantInput, SectionInput } from '../../shared/schemas'
import type { Db } from '../db/client'
import { items, photos, restaurants, sections } from '../db/schema'

/*
 * Modifiche fatte dal ristoratore. Ogni funzione riceve il ristorante della sessione
 * e lo mette in ogni condizione: un id di un altro locale risulta "non trovato".
 */

export class NotFound extends Error {}
export class Conflict extends Error {}
export class LimitReached extends Error {}

const MAX_SECTIONS = 60
const MAX_ITEMS = 1000

async function requirePhoto(db: Db, restaurantId: string, photoId: string | null) {
  if (!photoId) return
  const rows = await db.select({ id: photos.id }).from(photos)
    .where(and(eq(photos.id, photoId), eq(photos.restaurantId, restaurantId)))
  if (!rows.length) throw new NotFound('Foto non trovata: caricala di nuovo')
}

async function requireSection(db: Db, restaurantId: string, sectionId: string) {
  const rows = await db.select({ id: sections.id }).from(sections)
    .where(and(eq(sections.id, sectionId), eq(sections.restaurantId, restaurantId)))
  if (!rows.length) throw new NotFound('Sezione non trovata')
}

export async function createSection(db: Db, restaurantId: string, input: SectionInput): Promise<string> {
  const [stats] = await db.select({ count: count(), last: max(sections.position) })
    .from(sections).where(eq(sections.restaurantId, restaurantId))
  if (stats!.count >= MAX_SECTIONS) throw new LimitReached(`Massimo ${MAX_SECTIONS} sezioni`)
  const [row] = await db.insert(sections)
    .values({ ...input, restaurantId, position: (stats!.last ?? -1) + 1 }).returning({ id: sections.id })
  return row!.id
}

export async function updateSection(db: Db, restaurantId: string, id: string, input: SectionInput): Promise<void> {
  const rows = await db.update(sections).set(input)
    .where(and(eq(sections.id, id), eq(sections.restaurantId, restaurantId))).returning({ id: sections.id })
  if (!rows.length) throw new NotFound('Sezione non trovata')
}

/** Elimina la sezione con tutti i suoi piatti. */
export async function deleteSection(db: Db, restaurantId: string, id: string): Promise<void> {
  await db.delete(sections).where(and(eq(sections.id, id), eq(sections.restaurantId, restaurantId)))
}

async function nextItemPosition(db: Db, sectionId: string): Promise<number> {
  const [row] = await db.select({ last: max(items.position) }).from(items).where(eq(items.sectionId, sectionId))
  return (row!.last ?? -1) + 1
}

export async function createItem(db: Db, restaurantId: string, input: ItemInput): Promise<string> {
  await requireSection(db, restaurantId, input.sectionId)
  await requirePhoto(db, restaurantId, input.photoId)
  const [stats] = await db.select({ count: count() }).from(items).where(eq(items.restaurantId, restaurantId))
  if (stats!.count >= MAX_ITEMS) throw new LimitReached(`Massimo ${MAX_ITEMS} piatti`)
  const [row] = await db.insert(items)
    .values({ ...input, restaurantId, position: await nextItemPosition(db, input.sectionId) }).returning({ id: items.id })
  return row!.id
}

export async function updateItem(db: Db, restaurantId: string, id: string, input: ItemInput): Promise<void> {
  const mine = and(eq(items.id, id), eq(items.restaurantId, restaurantId))
  const [current] = await db.select({ sectionId: items.sectionId }).from(items).where(mine)
  if (!current) throw new NotFound('Piatto non trovato')
  await requireSection(db, restaurantId, input.sectionId)
  await requirePhoto(db, restaurantId, input.photoId)
  const moved = current.sectionId === input.sectionId ? {} : { position: await nextItemPosition(db, input.sectionId) }
  await db.update(items).set({ ...input, ...moved }).where(mine)
}

/** Le modifiche veloci dall'elenco: cambiano un solo dato e lasciano stare il resto del piatto. */
export async function patchItem(
  db: Db, restaurantId: string, id: string, change: Pick<ItemInput, 'soldOut'> | Pick<ItemInput, 'prices'> | Pick<ItemInput, 'photoId'>,
): Promise<void> {
  if ('photoId' in change) await requirePhoto(db, restaurantId, change.photoId)
  const rows = await db.update(items).set(change)
    .where(and(eq(items.id, id), eq(items.restaurantId, restaurantId))).returning({ id: items.id })
  if (!rows.length) throw new NotFound('Piatto non trovato')
}

export async function deleteItem(db: Db, restaurantId: string, id: string): Promise<void> {
  await db.delete(items).where(and(eq(items.id, id), eq(items.restaurantId, restaurantId)))
}

/** L'elenco deve contenere tutte le righe, altrimenti qualcuno ha cambiato il menu nel frattempo. */
function sameIds(ids: string[], rows: { id: string }[]): boolean {
  const set = new Set(ids)
  return set.size === ids.length && rows.length === ids.length && rows.every(row => set.has(row.id))
}

export async function orderSections(db: Db, restaurantId: string, ids: string[]): Promise<void> {
  await db.transaction(async (tx) => {
    const rows = await tx.select({ id: sections.id }).from(sections)
      .where(eq(sections.restaurantId, restaurantId)).orderBy(sections.id).for('update')
    if (!sameIds(ids, rows)) throw new Conflict('Il menu è cambiato: ricarica la pagina')
    for (const [position, id] of ids.entries()) await tx.update(sections).set({ position }).where(eq(sections.id, id))
  })
}

export async function orderItems(db: Db, restaurantId: string, sectionId: string, ids: string[]): Promise<void> {
  await db.transaction(async (tx) => {
    const rows = await tx.select({ id: items.id }).from(items)
      .where(and(eq(items.sectionId, sectionId), eq(items.restaurantId, restaurantId))).orderBy(items.id).for('update')
    if (!sameIds(ids, rows)) throw new Conflict('Il menu è cambiato: ricarica la pagina')
    for (const [position, id] of ids.entries()) await tx.update(items).set({ position }).where(eq(items.id, id))
  })
}

export async function updateRestaurant(db: Db, restaurantId: string, input: RestaurantInput): Promise<void> {
  await requirePhoto(db, restaurantId, input.logoId)
  await requirePhoto(db, restaurantId, input.coverId)
  await db.update(restaurants).set(input).where(eq(restaurants.id, restaurantId))
}

/**
 * Aggiunge molti piatti in una volta. Una sezione con lo stesso nome viene completata, non duplicata.
 * Gli allergeni restano "non indicati": nel testo incollato non si possono dedurre.
 */
export async function importMenu(db: Db, restaurantId: string, input: ImportInput): Promise<number> {
  return db.transaction(async (tx) => {
    // Due importazioni insieme aspettano il loro turno, così non creano sezioni doppie.
    await tx.select({ id: restaurants.id }).from(restaurants).where(eq(restaurants.id, restaurantId)).for('update')
    const existing = await tx.select({ id: sections.id, name: sections.name }).from(sections).where(eq(sections.restaurantId, restaurantId))
    const byName = new Map(existing.map(section => [section.name.toLowerCase(), section.id]))
    const [stats] = await tx.select({ count: count() }).from(items).where(eq(items.restaurantId, restaurantId))
    const added = input.sections.reduce((sum, section) => sum + section.items.length, 0)
    if (stats!.count + added > MAX_ITEMS) throw new LimitReached(`Massimo ${MAX_ITEMS} piatti`)
    for (const section of input.sections) {
      const key = section.name.toLowerCase()
      const sectionId = byName.get(key) ?? await createSection(tx, restaurantId, { name: section.name, description: '', visible: true })
      byName.set(key, sectionId)
      const start = await nextItemPosition(tx, sectionId)
      if (section.items.length) {
        await tx.insert(items).values(section.items.map((item, i) => ({
          restaurantId, sectionId, position: start + i, name: item.name, description: item.description,
          prices: item.cents === null ? [] : [{ label: '', cents: item.cents }], allergens: null, tags: [],
        })))
      }
    }
    return added
  })
}
