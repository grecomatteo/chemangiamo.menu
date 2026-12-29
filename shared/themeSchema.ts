// Separato da theme.ts: così la libreria dei controlli non finisce nelle pagine aperte dai clienti.
import { z } from 'zod'
import { FONT_KEYS } from './fonts'
import { contrast } from './theme'

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Usa un colore esadecimale, per esempio #1f3a2d')

export const colorsSchema = z.strictObject({
  background: hex,
  text: hex,
  accent: hex,
  /** Solo per `tinte`: i colori dei campi, se il locale ha già i suoi. Senza, nascono dall'accento. */
  fields: z.array(hex).min(3).max(6).optional(),
}).refine(c => contrast(c.background, c.text) >= 7, {
  message: 'Testo e sfondo sono troppo simili: il menu si legge male (contrasto minimo 7:1)',
})

/** Font del cliente già salvato sul server: nome e file in <dati>/font. */
const customFontSchema = z.strictObject({
  name: z.string().regex(/^[\p{L}\p{N} -]{1,40}$/u),
  file: z.string().regex(/^[0-9a-f-]{36}\.woff2$/),
})

const fontSchema = z.union([z.enum(FONT_KEYS), customFontSchema])

export const themeSchema = z.strictObject({
  colors: colorsSchema,
  fonts: z.strictObject({ heading: fontSchema, body: fontSchema }),
})

export type Theme = z.infer<typeof themeSchema>
export type ThemeFont = z.infer<typeof fontSchema>
