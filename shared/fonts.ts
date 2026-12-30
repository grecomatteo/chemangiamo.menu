/**
 * Font pronti all'uso, in public/fonts. Licenza OFL, serviti dal nostro server.
 * Per aggiungerne uno: file .woff2 e licenza in public/fonts, una riga qui, poi `npx tsx scripts/larghezze.ts`.
 * Se il font non è variabile, `files` elenca i pesi: un file <nome>-<peso>.woff2 per ognuno.
 */
export const FONTS = {
  'hanken-grotesk': { family: 'Hanken Grotesk', weight: '100 900', fallback: 'sans-serif' },
  'archivo': { family: 'Archivo', weight: '100 900', fallback: 'sans-serif' },
  'bricolage-grotesque': { family: 'Bricolage Grotesque', weight: '200 800', fallback: 'sans-serif' },
  'poppins': { family: 'Poppins', weight: '400 800', fallback: 'sans-serif', files: [400, 600, 700, 800] },
  'nunito': { family: 'Nunito', weight: '200 1000', fallback: 'sans-serif' },
  'oswald': { family: 'Oswald', weight: '200 700', fallback: 'sans-serif' },
  'bebas-neue': { family: 'Bebas Neue', weight: '400', fallback: 'sans-serif' },
  'anton': { family: 'Anton', weight: '400', fallback: 'sans-serif' },
  'bagel-fat-one': { family: 'Bagel Fat One', weight: '400', fallback: 'sans-serif' },
  'shrikhand': { family: 'Shrikhand', weight: '400', fallback: 'serif' },
  'gloock': { family: 'Gloock', weight: '400', fallback: 'serif' },
  'fraunces': { family: 'Fraunces', weight: '100 900', fallback: 'serif' },
  'newsreader': { family: 'Newsreader', weight: '200 800', fallback: 'serif' },
  'playfair-display': { family: 'Playfair Display', weight: '400 900', fallback: 'serif' },
} as const

export type FontKey = keyof typeof FONTS
export const FONT_KEYS = Object.keys(FONTS) as [FontKey, ...FontKey[]]
