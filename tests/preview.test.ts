import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { previewVersion, restaurantPreview } from '../server/services/preview'
import type { Restaurant } from '../server/services/restaurants'

let dir: string
const readFont = (file: string) => readFile(join('public/fonts', file))
const restaurant = (changes: Partial<Restaurant>) => ({
  id: crypto.randomUUID(), name: 'Da Gino', logoId: null, coverId: null, phone: '',
  theme: { colors: { background: '#ffffff', text: '#111111', accent: '#c4281c' }, fonts: { heading: 'fraunces', body: 'archivo' } },
  ...changes,
}) as Restaurant
/** Il colore di un punto dell'immagine. */
async function pixel(image: Buffer, left: number, top: number) {
  return [...await sharp(image).extract({ left, top, width: 1, height: 1 }).raw().toBuffer()]
}

beforeAll(async () => {
  dir = await mkdtemp(join(tmpdir(), 'anteprima-'))
  await mkdir(join(dir, 'foto'))
  const save = (name: string, width: number, height: number, background: object) =>
    sharp({ create: { width, height, channels: 4, background: background as never } }).webp({ lossless: true }).toFile(join(dir, 'foto', name))
  await save('blu-1600.webp', 800, 1000, { r: 0, g: 0, b: 200, alpha: 1 })
  // Un quadrato bianco con il bordo trasparente: sul fondo bianco del locale sparirebbe.
  await sharp({ create: { width: 200, height: 200, channels: 4, background: '#ffffff' } })
    .extend({ top: 40, bottom: 40, left: 40, right: 40, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ lossless: true }).toFile(join(dir, 'foto', 'bianco-960.webp'))
})
afterAll(() => rm(dir, { recursive: true }))

describe('anteprima dei link', () => {
  it('cambia versione con ciò che si vede, non con il resto', () => {
    const base = restaurant({ id: 'uno' })
    const version = previewVersion(base)
    expect(previewVersion({ ...base, phone: '080 000' })).toBe(version)
    for (const change of [{ logoId: 'a' }, { coverId: 'a' }, { name: 'Da Pino' }]) expect(previewVersion({ ...base, ...change })).not.toBe(version)
  })
  it('mostra foto e logo, e un logo chiaro ha un fondo scuro', async () => {
    const image = await restaurantPreview(restaurant({ coverId: 'blu', logoId: 'bianco' }), dir, readFont)
    expect(await sharp(image).metadata()).toMatchObject({ format: 'jpeg', width: 1200, height: 630 })
    const [, , blue] = await pixel(image, 50, 50)
    expect(blue).toBeGreaterThan(150)
    expect(Math.max(...await pixel(image, 350, 600))).toBeLessThan(60)
  })
  it('esce sempre: senza foto, con file rotti, con un nome lungo', async () => {
    for (const changes of [{}, { logoId: 'manca', coverId: 'manca' }, { name: 'Antica Trattoria del Borgo Vecchio di San Giovannino 🍕' }]) {
      const image = await restaurantPreview(restaurant(changes), dir, readFont)
      expect((await sharp(image).metadata()).width).toBe(1200)
      const [red] = await pixel(image, 20, 20)
      expect(red).toBeGreaterThan(180)
    }
  })
})
