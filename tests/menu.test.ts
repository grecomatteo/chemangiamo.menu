import { randomUUID } from 'node:crypto'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { eq, sql } from 'drizzle-orm'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { ItemInput } from '../shared/schemas'
import { items, photos, sessions, users } from '../server/db/schema'
import { changeEmail, changePassword, findSession, logIn, logOut } from '../server/services/auth'
import { createClient, grantAccess } from '../server/services/clients'
import { Busy, Gate, Limiter, networkOf } from '../server/services/limiter'
import { createItem, createSection, deleteItem, deleteSection, importMenu, orderItems, orderSections, updateItem, updateRestaurant, updateSection } from '../server/services/menu'
import { cleanPhotos, InvalidPhoto, savePhoto } from '../server/services/photos'
import { findRestaurant, loadSections, publicMenu, restaurantProfile } from '../server/services/restaurants'
import { testDb } from './db'

let ctx: Awaited<ReturnType<typeof testDb>>
const mine = { id: '', password: '' }
const other = { id: '', password: '' }
const EMAIL = 'gino@example.com'

beforeAll(async () => {
  ctx = await testDb()
  await createClient(ctx.db, ctx.dataDir, 'mio', 'clienti/demo-pizzeria')
  await createClient(ctx.db, ctx.dataDir, 'altro', 'clienti/demo-osteria')
  for (const [slug, target] of [['mio', mine], ['altro', other]] as const) {
    target.id = (await findRestaurant(ctx.db, slug))!.id
    target.password = await grantAccess(ctx.db, slug, EMAIL)
  }
})
afterAll(() => ctx.close())

const item = (sectionId: string, extra: Partial<ItemInput> = {}): ItemInput => ({
  sectionId, name: 'Prova', description: '', prices: [], allergens: null, tags: [], photoId: null, soldOut: false, visible: true, ...extra,
})
const jpeg = () => sharp({ create: { width: 1200, height: 800, channels: 3, background: '#a33' } })
  .withExif({ IFD0: { Make: 'Telefono' } }).jpeg().toBuffer()

describe('un ristorante non tocca i dati di un altro', () => {
  it('ogni modifica con id altrui fallisce e non cambia nulla', async () => {
    const before = await loadSections(ctx.db, other.id)
    const section = before[0]!
    const dish = section.items[0]!
    const ownSection = (await loadSections(ctx.db, mine.id))[0]!.id
    const photo = await savePhoto(ctx.db, ctx.dataDir, other.id, await jpeg())
    const { db } = ctx

    await expect(updateSection(db, mine.id, section.id, { name: 'X', description: '', visible: false })).rejects.toThrow('non trovata')
    await expect(updateItem(db, mine.id, dish.id, item(ownSection))).rejects.toThrow('non trovato')
    for (const change of [{ soldOut: true }, { prices: [] }, { photoId: null }]) {
      await expect(updateItem(db, mine.id, dish.id, change)).rejects.toThrow('non trovato')
    }
    await expect(createItem(db, mine.id, item(section.id))).rejects.toThrow('non trovata')
    await expect(createItem(db, mine.id, item(ownSection, { photoId: photo.id }))).rejects.toThrow('Foto')
    await expect(orderItems(db, mine.id, section.id, section.items.map(i => i.id))).rejects.toThrow('cambiato')
    await expect(orderSections(db, mine.id, before.map(s => s.id))).rejects.toThrow('cambiato')
    const { logo: _l, cover: _c, ...profile } = await restaurantProfile(db, (await findRestaurant(db, 'mio'))!)
    await expect(updateRestaurant(db, mine.id, { ...profile, logoId: photo.id, coverId: null })).rejects.toThrow('Foto')
    await deleteItem(db, mine.id, dish.id)
    await deleteSection(db, mine.id, section.id)

    expect(await loadSections(db, other.id)).toEqual(before)
  })

  it('anche il database rifiuta sezioni e foto altrui', async () => {
    const [section] = await loadSections(ctx.db, other.id)
    await expect(ctx.db.insert(items).values({ restaurantId: mine.id, sectionId: section!.id, name: 'X', prices: [], tags: [], position: 0 })).rejects.toThrow()
  })
})

describe('menu', () => {
  it('crea, ordina, sposta e nasconde', async () => {
    const { db } = ctx
    const a = await createSection(db, mine.id, { name: 'A', description: '', visible: true })
    const b = await createSection(db, mine.id, { name: 'B', description: '', visible: true })
    const one = await createItem(db, mine.id, item(a, { name: 'Uno' }))
    const two = await createItem(db, mine.id, item(a, { name: 'Due' }))
    await orderItems(db, mine.id, a, [two, one])
    await expect(orderItems(db, mine.id, a, [two])).rejects.toThrow('cambiato')
    await expect(orderItems(db, mine.id, a, [two, two])).rejects.toThrow('cambiato')
    const names = async (id: string) => (await loadSections(db, mine.id)).find(s => s.id === id)!.items.map(i => i.name)
    expect(await names(a)).toEqual(['Due', 'Uno'])
    await updateItem(db, mine.id, one, item(b, { name: 'Uno', visible: false }))
    expect(await names(b)).toEqual(['Uno'])
    const menu = await publicMenu(db, (await findRestaurant(db, 'mio'))!)
    // B contiene solo un piatto nascosto: non appare.
    expect(menu.sections.at(-1)!.items.map(i => i.name)).toEqual(['Due'])
    expect(JSON.stringify(menu)).not.toMatch(/restaurantId|visible|passwordHash/)
  })
})

describe('importazione', () => {
  it('completa le sezioni esistenti e non indica allergeni', async () => {
    const { db } = ctx
    const before = await loadSections(db, mine.id)
    const dish = { name: 'Nuovo', description: '', prices: [{ label: '', cents: 500 }] }
    expect(await importMenu(db, mine.id, { sections: [{ name: 'fritti', items: [dish] }, { name: 'Dolci', items: [dish, dish] }] })).toBe(3)
    const after = await loadSections(db, mine.id)
    expect(after).toHaveLength(before.length + 1)
    expect(after[0]!.items.at(-1)).toMatchObject({ name: 'Nuovo', prices: [{ label: '', cents: 500 }], allergens: null })
    expect(after.at(-1)!.items).toHaveLength(2)
  })
})

describe('modifiche veloci', () => {
  it('cambiano solo i campi ricevuti e non accettano la foto di un altro', async () => {
    const { db, dataDir } = ctx
    const find = async (id: string) => (await loadSections(db, mine.id)).flatMap(s => s.items).find(i => i.id === id)!
    const dish = (await loadSections(db, mine.id))[0]!.items[0]!
    const prices = [{ label: '', cents: 950 }]
    await updateItem(db, mine.id, dish.id, { prices })
    expect(await find(dish.id)).toEqual({ ...dish, prices })
    const foreign = await savePhoto(db, dataDir, other.id, await jpeg())
    await expect(updateItem(db, mine.id, dish.id, { photoId: foreign.id })).rejects.toThrow('Foto non trovata')
    const photo = await savePhoto(db, dataDir, mine.id, await jpeg())
    await updateItem(db, mine.id, dish.id, { photoId: photo.id })
    expect(await find(dish.id)).toEqual({ ...dish, prices, photo })
  })
})

describe('foto', () => {
  it('toglie i metadati, rifiuta ciò che non è una foto e pulisce quelle non usate', async () => {
    const { db, dataDir } = ctx
    const photo = await savePhoto(db, dataDir, mine.id, await jpeg())
    const file = join(dataDir, 'foto', `${photo.id}-960.webp`)
    expect((await sharp(file).metadata()).exif).toBeUndefined()
    await expect(savePhoto(db, dataDir, mine.id, Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>'))).rejects.toThrow(InvalidPhoto)

    const used = (await loadSections(db, mine.id)).flatMap(s => s.items).find(i => i.photo)!.photo!
    await cleanPhotos(db, dataDir, mine.id)
    expect(existsSync(file)).toBe(true)
    await db.update(photos).set({ createdAt: sql`now() - interval '2 days'` }).where(eq(photos.restaurantId, mine.id))
    await cleanPhotos(db, dataDir, mine.id)
    expect(existsSync(file)).toBe(false)
    expect(existsSync(join(dataDir, 'foto', `${used.id}-960.webp`))).toBe(true)
  })
})

describe('accesso', () => {
  it('vale solo per il proprio ristorante', async () => {
    const { db } = ctx
    expect(await logIn(db, other.id, EMAIL, mine.password)).toBeNull()
    expect(await logIn(db, mine.id, 'nessuno@example.com', mine.password)).toBeNull()
    const token = (await logIn(db, mine.id, EMAIL, mine.password))!
    expect((await findSession(db, mine.id, token))?.email).toBe(EMAIL)
    expect(await findSession(db, other.id, token)).toBeNull()
    await logOut(db, token)
    expect(await findSession(db, mine.id, token)).toBeNull()
  })

  it('scade, e il cambio password chiude gli altri dispositivi', async () => {
    const { db } = ctx
    const here = (await logIn(db, mine.id, EMAIL, mine.password))!
    const there = (await logIn(db, mine.id, EMAIL, mine.password))!
    const [user] = await db.select().from(users).where(eq(users.restaurantId, mine.id))
    expect(await changePassword(db, user!.id, here, 'sbagliata', 'una-password-nuova')).toBe(false)
    expect(await changePassword(db, user!.id, here, mine.password, 'una-password-nuova')).toBe(true)
    expect(await findSession(db, mine.id, there)).toBeNull()
    expect(await findSession(db, mine.id, here)).not.toBeNull()
    expect(await logIn(db, mine.id, EMAIL, mine.password)).toBeNull()

    await db.update(sessions).set({ expiresAt: new Date(Date.now() - 1000) }).where(eq(sessions.userId, user!.id))
    expect(await findSession(db, mine.id, here)).toBeNull()
    // Una nuova password data da noi chiude tutte le sessioni.
    const token = (await logIn(db, mine.id, EMAIL, 'una-password-nuova'))!
    await grantAccess(db, 'mio', EMAIL)
    expect(await findSession(db, mine.id, token)).toBeNull()
  })

  it('la password può essere scelta con il proprietario, e l’email cambiata dopo', async () => {
    const { db } = ctx
    await expect(grantAccess(db, 'altro', 'lia@example.com', 'corta')).rejects.toThrow('10 caratteri')
    await grantAccess(db, 'altro', 'lia@example.com', 'scelta-insieme')
    const here = (await logIn(db, other.id, 'lia@example.com', 'scelta-insieme'))!
    const there = (await logIn(db, other.id, 'lia@example.com', 'scelta-insieme'))!
    const lia = (await findSession(db, other.id, here))!
    expect(await changeEmail(db, lia.id, here, 'sbagliata', 'nuova@example.com')).toBe('wrong-password')
    expect(await changeEmail(db, lia.id, here, 'scelta-insieme', EMAIL)).toBe('taken')
    expect(await changeEmail(db, lia.id, here, 'scelta-insieme', 'nuova@example.com')).toBe('ok')
    expect(await findSession(db, other.id, there)).toBeNull()
    expect((await findSession(db, other.id, here))?.email).toBe('nuova@example.com')
    expect(await logIn(db, other.id, 'lia@example.com', 'scelta-insieme')).toBeNull()
    expect(await logIn(db, mine.id, 'nuova@example.com', 'scelta-insieme')).toBeNull()
  })

  it('un operatore entra in ogni ristorante, un ristoratore no', async () => {
    const { db } = ctx
    // Stessa email anche come utente di un ristorante: le due password restano separate.
    const operator = await grantAccess(db, null, EMAIL)
    const own = await grantAccess(db, 'mio', EMAIL)
    const token = (await logIn(db, other.id, EMAIL, operator))!
    expect(await findSession(db, other.id, token)).not.toBeNull()
    expect(await findSession(db, mine.id, token)).not.toBeNull()
    expect(await logIn(db, other.id, EMAIL, own)).toBeNull()
    const ownToken = (await logIn(db, mine.id, EMAIL, own))!
    expect(await findSession(db, other.id, ownToken)).toBeNull()
    expect(await grantAccess(db, null, EMAIL)).not.toBe(operator)
    expect(await db.select().from(users).where(eq(users.email, EMAIL))).toHaveLength(3)
    expect(await findSession(db, mine.id, token)).toBeNull()
  })

  it('limita i tentativi', () => {
    const limiter = new Limiter(2, 1000)
    const key = randomUUID()
    expect([limiter.take(key, 0), limiter.take(key, 1), limiter.take(key, 2)]).toEqual([true, true, false])
    expect(limiter.take(key, 1001)).toBe(true)
    expect(networkOf('2001:db8:1:2:aaaa::1')).toBe(networkOf('2001:0db8:1:2::ffff'))
    expect(networkOf('2001:db8::1')).toBe('2001:db8:0:0')
    expect(networkOf('::ffff:1.2.3.4')).toBe('1.2.3.4')
  })

  it('mette in fila il lavoro pesante e rifiuta l’eccesso', async () => {
    const gate = new Gate(1, 1)
    let open = () => {}
    const first = gate.run(() => new Promise<void>(resolve => open = resolve))
    const second = gate.run(async () => 'fatto')
    await expect(gate.run(async () => {})).rejects.toThrow(Busy)
    open()
    await first
    expect(await second).toBe('fatto')
    expect(await gate.run(async () => 'libero')).toBe('libero')
  })
})
