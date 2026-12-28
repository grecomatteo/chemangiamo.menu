import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { Font } from 'fontkit'
import { create } from 'fontkit'
import sharp from 'sharp'
import type { ThemeFont } from '../../shared/theme'
import { FONTS } from '../../shared/fonts'
import { logoBackground, mostReadable } from './icon'
import type { Restaurant } from './restaurants'

/*
 * L'immagine dei link condivisi: foto di copertina e, in basso al centro, un cartello con il logo.
 * Tutto ciò che conta sta nel quadrato centrale: è quello che resta quando WhatsApp mostra il riquadro piccolo.
 */
export const PREVIEW = { width: 1200, height: 630 }
const PLATE = { width: 540, padding: 36, radius: 36 }
/** Spazio per logo e nome: con la foto sotto, e da soli sul colore del locale. */
const ROOM = { plate: { width: PLATE.width - 2 * PLATE.padding, height: 190 }, alone: { width: 540, height: 360 } }
type Room = typeof ROOM.plate

export type ReadFont = (file: string) => Promise<Buffer>

/** Cambia quando cambia qualcosa che si vede: chi condivide di nuovo il link riceve l'immagine nuova. Il primo numero è la versione del disegno. */
export function previewVersion({ logoId, coverId, name, theme }: Restaurant): string {
  return createHash('sha256').update(JSON.stringify([1, logoId, coverId, name, theme])).digest('hex').slice(0, 12)
}

/** La copertina a tutto campo. Se è verticale si taglia più in basso che in alto: lì c'è il cartello, e il piatto di solito sta sopra. */
async function drawCover(file: string, background: string): Promise<Buffer> {
  const { width, height } = PREVIEW
  const { data, info } = await sharp(file).flatten({ background }).resize({ width, height, fit: 'outside' }).toBuffer({ resolveWithObject: true })
  return sharp(data).extract({ width, height, left: Math.round((info.width - width) / 2), top: Math.round((info.height - height) * 0.35) }).toBuffer()
}

async function openFont(font: ThemeFont, dataDir: string, readFont: ReadFont): Promise<Font> {
  if (typeof font !== 'string') return create(await readFile(join(dataDir, 'font', font.file))) as Font
  const file = 'files' in FONTS[font] ? `${font}-700.woff2` : `${font}.woff2`
  const opened = create(await readFont(file)) as Font
  const weight = opened.variationAxes.wght
  return weight ? opened.getVariation({ wght: Math.min(700, weight.max) }) : opened
}

/** Tutti i modi di dividere le parole in al massimo tre righe. */
function splits(words: string[], lines = 3): string[][] {
  if (words.length === 1 || lines === 1) return [[words.join(' ')]]
  return [[words.join(' ')], ...words.slice(1).flatMap((_, i) =>
    splits(words.slice(i + 1), lines - 1).map(rest => [words.slice(0, i + 1).join(' '), ...rest]))]
}

interface Drawing { svg: string, width: number, height: number }

/** Il nome con il font dei titoli, diviso nelle righe che permettono le lettere più grandi. Diventa un tracciato: sul server non servono font installati. */
function drawName(font: Font, name: string, color: string, room: Room, largest: number): Drawing {
  const em = font.unitsPerEm
  // Le maiuscole contano come altezza della riga; accenti e discendenti hanno il loro spazio.
  const cap = (font.capHeight || em * 0.7) / em
  const words = name.trim().split(/\s+/).slice(0, 12)
  const options = splits(words).map((lines) => {
    const runs = lines.map(line => font.layout(line))
    const widest = Math.max(...runs.map(run => run.advanceWidth)) / em
    const tall = (cap + 0.42) + (lines.length - 1) * 1.05
    return { runs, widest, tall, size: Math.min(largest, room.width / widest, room.height / tall) }
  })
  const { runs, tall, size, widest } = options.reduce((best, option) => option.size > best.size * 1.08 ? option : best)
  const width = Math.ceil(widest * size)
  const height = Math.ceil(tall * size)
  const scale = size / em
  const paths = runs.map((run, row) => {
    let x = (width - run.advanceWidth * scale) / 2
    const y = (cap + 0.21 + row * 1.05) * size
    return run.glyphs.map((glyph, i) => {
      const { xAdvance, xOffset, yOffset } = run.positions[i]!
      const path = `<path transform="translate(${(x + xOffset * scale).toFixed(2)} ${(y - yOffset * scale).toFixed(2)}) scale(${scale} ${-scale})" d="${glyph.path.toSVG()}"/>`
      x += xAdvance * scale
      return path
    }).join('')
  }).join('')
  return { svg: `<g fill="${color}">${paths}</g>`, width, height }
}

const svg = (width: number, height: number, content: string) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${content}</svg>`)

/** Un logo largo è quasi sempre già il nome scritto. Sotto a uno quadrato o tondo il nome si aggiunge. */
const WIDE_LOGO = 1.6

async function compose(restaurant: Restaurant, dataDir: string, readFont: ReadFont, useLogo: boolean): Promise<Buffer> {
  const { colors, fonts } = restaurant.theme
  const photo = (id: string, width: number) => join(dataDir, 'foto', `${id}-${width}.webp`)
  const cover = restaurant.coverId
    ? await drawCover(photo(restaurant.coverId, 1600), colors.background).catch(() => null)
    : null
  const room = cover ? ROOM.plate : ROOM.alone

  let background = cover ? colors.background : colors.accent
  let logo: { data: Buffer, info: { width: number, height: number } } | undefined
  if (useLogo && restaurant.logoId) {
    const file = photo(restaurant.logoId, 960)
    background = await logoBackground(file, restaurant)
    const trimmed = await sharp(file).trim().toBuffer({ resolveWithObject: true })
    const square = trimmed.info.width / trimmed.info.height < WIDE_LOGO
    logo = await sharp(trimmed.data).resize(room.width, Math.round(room.height * (square ? 0.78 : 0.9)), { fit: 'inside' }).toBuffer({ resolveWithObject: true })
  }

  let name: Drawing | undefined
  if (!logo || logo.info.width / logo.info.height < WIDE_LOGO) {
    const color = mostReadable([colors.background, colors.text], background)
    const space = logo ? { width: room.width, height: room.height * 0.3 } : room
    name = drawName(await openFont(fonts.heading, dataDir, readFont).catch(() => openFont('archivo', dataDir, readFont)), restaurant.name, color, space, logo ? 44 : cover ? 104 : 170)
  }

  const gap = logo && name ? 6 : 0
  const height = (logo?.info.height ?? 0) + gap + (name?.height ?? 0)
  const plateHeight = height + 2 * PLATE.padding
  const top = cover ? PREVIEW.height - plateHeight + PLATE.padding : Math.round((PREVIEW.height - height) / 2)
  const centered = (width: number) => Math.round((PREVIEW.width - width) / 2)

  const layers: { input: Buffer, left: number, top: number }[] = []
  if (cover) {
    // Il bordo basso resta fuori dall'immagine: il cartello è appoggiato in fondo, con i soli angoli alti arrotondati.
    layers.push({
      input: svg(PLATE.width, plateHeight, `<rect width="${PLATE.width}" height="${plateHeight + PLATE.radius}" rx="${PLATE.radius}" fill="${background}"/>`),
      left: centered(PLATE.width), top: PREVIEW.height - plateHeight,
    })
  }
  if (logo) layers.push({ input: logo.data, left: centered(logo.info.width), top })
  if (name) layers.push({ input: svg(name.width, name.height, name.svg), left: centered(name.width), top: top + height - name.height })

  const base = cover ? sharp(cover) : sharp({ create: { ...PREVIEW, channels: 3, background } })
  return base.composite(layers).jpeg({ quality: 80, mozjpeg: true }).toBuffer()
}

const drawn = new Map<string, { version: string, image: Promise<Buffer> }>()

/** L'anteprima del locale, composta una volta e tenuta in memoria finché logo, copertina, nome o tema non cambiano. */
export function restaurantPreview(restaurant: Restaurant, dataDir: string, readFont: ReadFont): Promise<Buffer> {
  const version = previewVersion(restaurant)
  const known = drawn.get(restaurant.id)
  if (known?.version === version) return known.image
  // Un logo illeggibile non deve lasciare il link senza immagine.
  const image = compose(restaurant, dataDir, readFont, true).catch(() => compose(restaurant, dataDir, readFont, false))
  drawn.set(restaurant.id, { version, image })
  image.catch(() => drawn.delete(restaurant.id))
  return image
}
