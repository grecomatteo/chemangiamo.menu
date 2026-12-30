import { randomUUID } from 'node:crypto'
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { join, parse, resolve, sep } from 'node:path'
import { eq } from 'drizzle-orm'
import sharp from 'sharp'
import { z } from 'zod'
import type { Plan } from '../../shared/plans'
import { PLAN_KEYS } from '../../shared/plans'
import { parsePrice } from '../../shared/price'
import { itemSchema, passwordSchema, restaurantSchema, sectionSchema } from '../../shared/schemas'
import { isValidSlug } from '../../shared/tenant'
import type { Theme } from '../../shared/theme'
import { TEMPLATE_KEYS } from '../../shared/theme'
import { colorsSchema } from '../../shared/themeSchema'
import { FONT_KEYS } from '../../shared/fonts'
import type { Db } from '../db/client'
import { items, restaurants, sections, sessions, users } from '../db/schema'
import { generatePassword, hashPassword } from './passwords'
import { savePhoto } from './photos'

/* La scheda di un cliente: clienti/<nome>/cliente.json. Guida: docs/nuovo-cliente.md */

const euro = z.string().transform((value, ctx) => {
  const cents = parsePrice(value)
  if (cents === null) {
    ctx.addIssue({ code: 'custom', message: `"${value}" non è un prezzo: scrivi per esempio "8,50"` })
    return z.NEVER
  }
  return cents
})
const file = z.string().regex(/^[\w-]+(\/[\w.-]+)*\.\w+$/, 'Percorso dentro la cartella del cliente, per esempio foto/logo.png')
const clientFont = z.union([
  z.enum(FONT_KEYS),
  z.strictObject({ name: z.string().regex(/^[\p{L}\p{N} -]{1,40}$/u), file: file.endsWith('.woff2') }),
])

const itemFields = itemSchema.shape
const clientItem = z.strictObject({
  name: itemFields.name,
  description: itemFields.description.default(''),
  price: euro.optional(),
  prices: z.array(z.strictObject({ label: z.string().trim().min(1).max(30), price: euro })).max(6).optional(),
  allergens: itemFields.allergens.default(null),
  tags: itemFields.tags.default([]),
  photo: file.optional(),
}).refine(item => !(item.price !== undefined && item.prices), 'Usa "price" oppure "prices", non entrambi')

const profile = restaurantSchema.shape
export const clientSchema = z.strictObject({
  name: profile.name,
  tagline: profile.tagline.default(''),
  address: profile.address.default(''),
  phone: profile.phone.default(''),
  hours: profile.hours.default(''),
  instagram: profile.instagram.default(''),
  coverCharge: euro.optional(),
  note: profile.note.default(''),
  logo: file.optional(),
  cover: file.optional(),
  plan: z.enum(PLAN_KEYS, `Pacchetto: ${PLAN_KEYS.join(', ')}`),
  template: z.enum(TEMPLATE_KEYS),
  theme: z.strictObject({ colors: colorsSchema, fonts: z.strictObject({ heading: clientFont, body: clientFont }) }),
  sections: z.array(z.strictObject({
    name: sectionSchema.shape.name,
    description: sectionSchema.shape.description.default(''),
    items: z.array(clientItem),
  })),
})
export type Client = z.output<typeof clientSchema>

export class ClientError extends Error {}

function readAsset(dir: string, path: string): Promise<Buffer> {
  const full = resolve(dir, path)
  if (!full.startsWith(resolve(dir) + sep)) throw new ClientError(`${path}: percorso non valido`)
  return readFile(full).catch(() => {
    throw new ClientError(`Manca il file ${path}`)
  })
}

/** Legge la scheda e controlla che ogni file citato esista. */
export async function readClient(dir: string): Promise<Client> {
  let json: unknown
  try {
    json = JSON.parse(await readFile(join(dir, 'cliente.json'), 'utf8'))
  }
  catch (error) {
    throw new ClientError(`Non riesco a leggere ${join(dir, 'cliente.json')}: ${(error as Error).message}`)
  }
  const parsed = clientSchema.safeParse(json)
  if (!parsed.success) throw new ClientError(z.prettifyError(parsed.error))
  const client = parsed.data
  const fonts = [client.theme.fonts.heading, client.theme.fonts.body]
  const paths = [
    client.logo,
    client.cover,
    ...client.sections.flatMap(section => section.items.map(item => item.photo)),
  ].filter(path => path !== undefined)
  for (const path of paths) await readAsset(dir, path)
  for (const font of fonts) {
    if (typeof font === 'string') continue
    const data = await readAsset(dir, font.file)
    if (data.toString('latin1', 0, 4) !== 'wOF2') throw new ClientError(`${font.file} non è un vero file WOFF2`)
  }
  return client
}

async function storeTheme(dataDir: string, dir: string, theme: Client['theme']): Promise<Theme> {
  const store = async (font: Client['theme']['fonts']['heading']) => {
    if (typeof font === 'string') return font
    const name = `${randomUUID()}.woff2`
    await mkdir(join(dataDir, 'font'), { recursive: true })
    await writeFile(join(dataDir, 'font', name), await readAsset(dir, font.file))
    return { name: font.name, file: name }
  }
  return { colors: theme.colors, fonts: { heading: await store(theme.fonts.heading), body: await store(theme.fonts.body) } }
}

/** Crea il ristorante con il suo menu, in bozza. Tutto o niente: un errore non lascia dati a metà. */
export async function createClient(db: Db, dataDir: string, slug: string, dir: string): Promise<void> {
  if (!isValidSlug(slug)) throw new ClientError(`"${slug}" non può essere un sottodominio: usa minuscole, numeri e trattini`)
  const client = await readClient(dir)
  const theme = await storeTheme(dataDir, dir, client.theme)
  await db.transaction(async (tx) => {
    const [restaurant] = await tx.insert(restaurants).values({
      slug,
      plan: client.plan,
      template: client.template,
      theme,
      name: client.name,
      tagline: client.tagline,
      address: client.address,
      phone: client.phone,
      hours: client.hours,
      instagram: client.instagram,
      coverChargeCents: client.coverCharge ?? null,
      note: client.note,
    }).onConflictDoNothing().returning({ id: restaurants.id })
    if (!restaurant) throw new ClientError(`Il cliente "${slug}" esiste già`)
    const restaurantId = restaurant.id
    const photo = async (path?: string) =>
      path ? (await savePhoto(tx, dataDir, restaurantId, await readAsset(dir, path))).id : null

    await tx.update(restaurants)
      .set({ logoId: await photo(client.logo), coverId: await photo(client.cover) })
      .where(eq(restaurants.id, restaurantId))

    for (const [position, section] of client.sections.entries()) {
      const [row] = await tx.insert(sections)
        .values({ restaurantId, position, name: section.name, description: section.description })
        .returning({ id: sections.id })
      for (const [itemPosition, item] of section.items.entries()) {
        await tx.insert(items).values({
          restaurantId,
          sectionId: row!.id,
          position: itemPosition,
          name: item.name,
          description: item.description,
          prices: item.prices?.map(({ label, price }) => ({ label, cents: price }))
            ?? (item.price === undefined ? [] : [{ label: '', cents: item.price }]),
          allergens: item.allergens,
          tags: item.tags,
          photoId: await photo(item.photo),
        })
      }
    }
  })
}

/** Rifà una demo dalla scheda aggiornata, tenendo gli accessi. Solo demo: il menu di un cliente vero è del ristoratore. */
export async function recreateDemo(db: Db, dataDir: string, slug: string, dir: string): Promise<void> {
  if (!slug.startsWith('demo-')) throw new ClientError(`"${slug}" non è una demo: il suo menu si cambia solo dall'admin`)
  await db.transaction(async (tx) => {
    const access = await tx.select({ email: users.email, passwordHash: users.passwordHash }).from(users)
      .innerJoin(restaurants, eq(users.restaurantId, restaurants.id)).where(eq(restaurants.slug, slug))
    const removed = await tx.delete(restaurants).where(eq(restaurants.slug, slug)).returning({ id: restaurants.id })
    if (!removed.length) throw new ClientError(`Il cliente "${slug}" non esiste`)
    await createClient(tx, dataDir, slug, dir)
    const [restaurant] = await tx.select({ id: restaurants.id }).from(restaurants).where(eq(restaurants.slug, slug))
    if (access.length) await tx.insert(users).values(access.map(user => ({ ...user, restaurantId: restaurant!.id })))
  })
}

/** Porta le foto originali nella cartella del cliente: dritte, larghe al massimo 1080 px, in WebP. */
export async function importPhotos(source: string, dir: string): Promise<string[]> {
  const files = (await readdir(source)).filter(name => /\.(jpe?g|png|webp)$/i.test(name))
  if (!files.length) throw new ClientError(`Nessuna foto JPG, PNG o WebP in ${source}`)
  const names = files.map(name => `${parse(name).name.normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.webp`)
  const double = names.find((name, index) => names.indexOf(name) !== index)
  if (double) throw new ClientError(`Due foto diventerebbero ${double}: cambia nome a una`)
  await mkdir(join(dir, 'foto'), { recursive: true })
  for (const [index, name] of files.entries()) {
    await sharp(join(source, name)).rotate().resize({ width: 1080, withoutEnlargement: true })
      .webp({ quality: 80 }).toFile(join(dir, 'foto', names[index]!))
  }
  return names
}

/** Aggiorna solo template, colori e font: menu e testi sono del ristoratore e non si toccano. */
export async function updateLook(db: Db, dataDir: string, slug: string, dir: string): Promise<void> {
  const client = await readClient(dir)
  const theme = await storeTheme(dataDir, dir, client.theme)
  const rows = await db.update(restaurants).set({ template: client.template, theme })
    .where(eq(restaurants.slug, slug)).returning({ id: restaurants.id })
  if (!rows.length) throw new ClientError(`Il cliente "${slug}" non esiste`)
}

/** Cambia pacchetto, e con lui la firma in fondo al menu. */
export async function setPlan(db: Db, slug: string, plan: string): Promise<void> {
  if (!PLAN_KEYS.includes(plan as Plan)) throw new ClientError(`Pacchetti: ${PLAN_KEYS.join(', ')}`)
  const rows = await db.update(restaurants).set({ plan: plan as Plan })
    .where(eq(restaurants.slug, slug)).returning({ id: restaurants.id })
  if (!rows.length) throw new ClientError(`Il cliente "${slug}" non esiste`)
}

export async function setStatus(db: Db, slug: string, status: 'bozza' | 'pubblicato' | 'sospeso'): Promise<void> {
  const rows = await db.update(restaurants).set({ status })
    .where(eq(restaurants.slug, slug)).returning({ id: restaurants.id })
  if (!rows.length) throw new ClientError(`Il cliente "${slug}" non esiste`)
}

/**
 * Crea l'accesso all'admin di un ristorante, o a tutti se `slug` è null (operatore).
 * Se l'email c'è già ne cambia la password. Usa la password scelta con il proprietario,
 * oppure ne crea una. Restituisce la password da consegnare.
 */
export async function grantAccess(db: Db, slug: string | null, email: string, chosen?: string): Promise<string> {
  const address = z.email('Email non valida').safeParse(email.trim().toLowerCase())
  if (!address.success) throw new ClientError('Email non valida')
  const [restaurant] = slug === null
    ? []
    : await db.select({ id: restaurants.id }).from(restaurants).where(eq(restaurants.slug, slug))
  if (slug !== null && !restaurant) throw new ClientError(`Il cliente "${slug}" non esiste`)
  const password = chosen ?? generatePassword()
  const valid = passwordSchema.shape.next.safeParse(password)
  if (!valid.success) throw new ClientError(`Password non valida: ${valid.error.issues[0]!.message.toLowerCase()}`)
  const passwordHash = await hashPassword(password)
  const [user] = await db.insert(users)
    .values({ restaurantId: restaurant?.id ?? null, email: address.data, passwordHash })
    .onConflictDoUpdate({ target: [users.restaurantId, users.email], set: { passwordHash } })
    .returning({ id: users.id })
  await db.delete(sessions).where(eq(sessions.userId, user!.id))
  return password
}
