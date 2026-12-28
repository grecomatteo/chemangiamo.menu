import { randomUUID } from 'node:crypto'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { and, count, eq, lt, notExists, or, sql } from 'drizzle-orm'
import sharp from 'sharp'
import type { Photo } from '../../shared/types'
import type { Db } from '../db/client'
import { items, photos, restaurants } from '../db/schema'

export const PHOTO_WIDTHS = [480, 960, 1600] as const
const MAX_PIXELS = 50_000_000
const MAX_PHOTOS = 1500

export class InvalidPhoto extends Error {}

const photoFile = (dataDir: string, id: string, width: number) => join(dataDir, 'foto', `${id}-${width}.webp`)

/**
 * Salva una foto in tre larghezze WebP. La ricodifica raddrizza lo scatto e toglie
 * i dati nascosti del telefono, compresa la posizione GPS.
 */
export async function savePhoto(db: Db, dataDir: string, restaurantId: string, source: Buffer): Promise<Photo> {
  const [stats] = await db.select({ count: count() }).from(photos).where(eq(photos.restaurantId, restaurantId))
  if (stats!.count >= MAX_PHOTOS) throw new InvalidPhoto(`Massimo ${MAX_PHOTOS} foto`)
  const id = randomUUID()
  let files: { width: number, data: Buffer }[]
  let size: { width: number, height: number }
  try {
    const image = sharp(source, { limitInputPixels: MAX_PIXELS, failOn: 'error' })
    const { format } = await image.metadata()
    if (!['jpeg', 'png', 'webp', 'heif'].includes(format ?? '')) throw new InvalidPhoto()
    const largest = await image.rotate()
      .resize({ width: PHOTO_WIDTHS.at(-1), height: 2400, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 80 }).toBuffer({ resolveWithObject: true })
    size = { width: largest.info.width, height: largest.info.height }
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

/** Anteprima 1200 × 630 per i link condivisi: la foto di copertina, oppure il logo sul colore del locale. */
export async function sharePreview(dataDir: string, { coverId, logoId, background }: { coverId: string | null, logoId: string | null, background: string }): Promise<Buffer | null> {
  const size = { width: 1200, height: 630 }
  const jpeg = { quality: 78, mozjpeg: true }
  if (coverId) return sharp(photoFile(dataDir, coverId, 1600)).resize({ ...size, fit: 'cover' }).flatten({ background }).jpeg(jpeg).toBuffer()
  if (!logoId) return null
  const logo = await sharp(photoFile(dataDir, logoId, 960)).resize({ width: 640, height: 360, fit: 'inside' }).toBuffer()
  return sharp({ create: { ...size, channels: 3, background } }).composite([{ input: logo }]).jpeg(jpeg).toBuffer()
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
