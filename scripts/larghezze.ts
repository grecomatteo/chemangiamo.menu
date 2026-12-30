/**
 * Misura quanto è larga ogni lettera dei nostri font, al peso dei titoli, e scrive shared/fontWidths.ts.
 * Serve ai template che riempiono la riga con un nome (giostra, manifesto): `npx tsx scripts/larghezze.ts`
 */
import { readFileSync, writeFileSync } from 'node:fs'
import type { Font } from 'fontkit'
import { create } from 'fontkit'
import { FONTS } from '../shared/fonts'

const WEIGHT = 800
export const LETTERS = ' !\'’&,-./0123456789:ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzÀÈÉÌÒÙàèéìòù'

const rows = Object.entries(FONTS).map(([key, font]) => {
  const file = 'files' in font ? `${key}-${font.files.at(-1)}` : key
  let face = create(readFileSync(`public/fonts/${file}.woff2`)) as Font
  const range = face.variationAxes.wght
  if (range) face = face.getVariation({ wght: Math.min(WEIGHT, range.max) })
  const widths = [...LETTERS].map(letter => Math.round(face.layout(letter).advanceWidth / face.unitsPerEm * 100))
  return `  '${key}': [${widths.join(', ')}],`
})
writeFileSync('shared/fontWidths.ts', `import type { FontKey } from './fonts'

/* Scritto da scripts/larghezze.ts: non si modifica a mano. Larghezza delle lettere in centesimi del corpo. */
export const LETTERS = ${JSON.stringify(LETTERS)}
export const FONT_WIDTHS: Record<FontKey, number[]> = {
${rows.join('\n')}
}
`)
