import { createHash } from 'node:crypto'
import { join } from 'node:path'
import sharp from 'sharp'
import { contrast } from '../../shared/theme'
import { LETTERS } from './letters'
import type { Restaurant } from './restaurants'

export const ICON_SIZES = [48, 180, 192, 512] as const
export type IconSize = (typeof ICON_SIZES)[number]

/** Cambia quando cambia il disegno: il telefono capisce così che deve aggiornare l'icona. */
export function iconVersion({ logoId, name, theme }: Restaurant): string {
  return createHash('sha256').update(JSON.stringify([logoId, name, theme.colors])).digest('hex').slice(0, 12)
}

const toHex = (channels: number[]) => `#${channels.map(value => Math.round(value).toString(16).padStart(2, '0')).join('')}`
export const mostReadable = (colors: string[], on: string) => colors.reduce((best, color) => contrast(color, on) > contrast(best, on) ? color : best)

/** Lo sfondo per un logo: il suo, se ne ha uno; altrimenti il colore del tema su cui si vede meglio. */
export async function logoBackground(file: string, { theme }: Restaurant): Promise<string> {
  const { background, text } = theme.colors
  const { data, info } = await sharp(file).resize(64, 64, { fit: 'inside' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const total = [0, 0, 0]
  let weight = 0
  let opaque = true
  for (let i = 0; i < data.length; i += info.channels) {
    const alpha = data[i + 3]! / 255
    if (alpha < 0.98) opaque = false
    weight += alpha
    for (let c = 0; c < 3; c++) total[c]! += data[i + c]! * alpha
  }
  return opaque
    ? toHex([...data.subarray(0, 3)])
    : mostReadable([background, text], toHex(total.map(sum => sum / (weight || 1))))
}

async function drawLogo(file: string, restaurant: Restaurant, size: IconSize): Promise<Buffer> {
  const fill = await logoBackground(file, restaurant)
  // Android ritaglia l'icona in un cerchio: il logo resta nella parte che si vede sempre.
  const box = Math.round(size * (size === 48 ? 0.88 : 0.66))
  const logo = await sharp(file).trim().resize(box, box, { fit: 'inside' }).toBuffer()
  return sharp({ create: { width: size, height: size, channels: 3, background: fill } })
    .composite([{ input: logo }]).png().toBuffer()
}

/** Senza logo: l'iniziale del nome sui colori del cliente. */
function drawLetter({ name, theme }: Restaurant, size: IconSize): Promise<Buffer> {
  const { accent, background, text } = theme.colors
  const initial = /[A-Z0-9]/.exec(name.normalize('NFD').toUpperCase())?.[0] ?? 'M'
  const { width, path } = LETTERS[initial]!
  const scale = 0.5 * 512 / 700
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">`
    + `<path fill="${accent}" d="M0 0h512v512H0z"/>`
    + `<path fill="${mostReadable([background, text], accent)}" transform="translate(${256 - width * scale / 2} 384) scale(${scale} ${-scale})" d="${path}"/></svg>`
  return sharp(Buffer.from(svg)).png().toBuffer()
}

const drawn = new Map<string, { version: string, png: Promise<Buffer> }>()

/** L'icona del locale, disegnata una volta e tenuta in memoria finché logo, nome o colori non cambiano. */
export function restaurantIcon(restaurant: Restaurant, dataDir: string, size: IconSize): Promise<Buffer> {
  const key = `${restaurant.id} ${size}`
  const version = iconVersion(restaurant)
  const known = drawn.get(key)
  if (known?.version === version) return known.png
  const png = restaurant.logoId
    // Un logo illeggibile non deve lasciare l'app senza icona.
    ? drawLogo(join(dataDir, 'foto', `${restaurant.logoId}-480.webp`), restaurant, size).catch(() => drawLetter(restaurant, size))
    : drawLetter(restaurant, size)
  drawn.set(key, { version, png })
  return png
}
