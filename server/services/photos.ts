import { randomUUID } from 'node:crypto'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { and, count, eq, lt, notExists, or, sql } from 'drizzle-orm'
import sharp from 'sharp'
import type { Photo, PhotoShape } from '../../shared/types'
import type { Db } from '../db/client'
import { items, photos, restaurants } from '../db/schema'

export const PHOTO_WIDTHS = [480, 960, 1600] as const
const MAX_PIXELS = 50_000_000
const MAX_PHOTOS = 1500

export class InvalidPhoto extends Error {}

const photoFile = (dataDir: string, id: string, width: number) => join(dataDir, 'foto', `${id}-${width}.webp`)

/** Riconosce i piatti senza sfondo e, tra questi, quelli rotondi visti dall'alto: una pizza può girare, un panino no. */
export async function photoShape(image: Buffer): Promise<PhotoShape> {
  if (!(await sharp(image).metadata()).hasAlpha) return 'piena'
  const side = 48
  const { data, info } = await sharp(image).resize(side, side, { fit: 'fill' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  let visible = 0
  let both = 0
  let either = 0
  for (let i = 0; i < side * side; i++) {
    const solid = data[i * info.channels + 3]! > 127
    const inCircle = Math.hypot(i % side - (side - 1) / 2, Math.floor(i / side) - (side - 1) / 2) <= side / 2
    if (solid) visible++
    if (solid && inCircle) both++
    if (solid || inCircle) either++
  }
  // Pochi punti trasparenti sono angoli arrotondati o un bordo, non uno sfondo tolto.
  if (visible > side * side * 0.94) return 'piena'
  const { width, height } = await sharp(image).metadata()
  return Math.abs(Math.log(width / height)) < 0.1 && both / either > 0.93 ? 'tonda' : 'ritaglio'
}

/**
 * Salva una foto in tre larghezze WebP. La ricodifica raddrizza lo scatto e toglie
 * i dati nascosti del telefono, compresa la posizione GPS.
 */
export async function savePhoto(db: Db, dataDir: string, restaurantId: string, source: Buffer): Promise<Photo> {
  const [stats] = await db.select({ count: count() }).from(photos).where(eq(photos.restaurantId, restaurantId))
  if (stats!.count >= MAX_PHOTOS) throw new InvalidPhoto(`Massimo ${MAX_PHOTOS} foto`)
  const id = randomUUID()
  let files: { width: number, data: Buffer }[]
  let size: { width: number, height: number, shape: PhotoShape }
  try {
    const image = sharp(source, { limitInputPixels: MAX_PIXELS, failOn: 'error' })
    const { format } = await image.metadata()
    if (!['jpeg', 'png', 'webp', 'heif'].includes(format ?? '')) throw new InvalidPhoto()
    const largest = await image.rotate()
      .resize({ width: PHOTO_WIDTHS.at(-1), height: 2400, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 80 }).toBuffer({ resolveWithObject: true })
    size = { width: largest.info.width, height: largest.info.height, shape: await photoShape(largest.data) }
    files = await Promise.all(PHOTO_WIDTHS.map(async width => ({
      width,
      data: width >= size.width
        ? largest.data
        : await sharp(largest.data).resize({ width }).webp({ quality: 76 }).toBuffer(),
    })))
  }
  catch {
    throw new InvalidPhoto('Non riesco a leggere questa foto. Prova con un file JPG o PNG.')
  }
  await mkdir(join(dataDir, 'foto'), { recursive: true })
  await Promise.all(files.map(file => writeFile(photoFile(dataDir, id, file.width), file.data)))
  await db.insert(photos).values({ id, restaurantId, ...size })
  return { id, ...size }
}

/** Elimina le foto non più usate. Quelle di oggi restano: possono servire a un piatto non ancora salvato. */
export async function cleanPhotos(db: Db, dataDir: string, restaurantId: string): Promise<void> {
  const removed = await db.delete(photos).where(and(
    eq(photos.restaurantId, restaurantId),
    lt(photos.createdAt, sql`now() - interval '1 day'`),
    notExists(db.select({ one: sql`1` }).from(items).where(eq(items.photoId, photos.id))),
    notExists(db.select({ one: sql`1` }).from(restaurants)
      .where(or(eq(restaurants.logoId, photos.id), eq(restaurants.coverId, photos.id)))),
  )).returning({ id: photos.id })
  await Promise.all(removed.flatMap(({ id }) =>
    PHOTO_WIDTHS.map(width => rm(photoFile(dataDir, id, width), { force: true }))))
}
