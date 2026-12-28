import { z } from 'zod'
import { FONTS, FONT_KEYS } from './fonts'

/** Nomi dei template. Ogni nome ha una cartella in app/templates e una voce nel registro. */
export const TEMPLATE_KEYS = ['base', 'vetrina', 'storie'] as const
export type TemplateKey = (typeof TEMPLATE_KEYS)[number]

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Usa un colore esadecimale, per esempio #1f3a2d')

function luminance(color: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = Number.parseInt(color.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Rapporto di contrasto WCAG, da 1 a 21. */
export function contrast(a: string, b: string): number {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y) as [number, number]
  return (high + 0.05) / (low + 0.05)
}

export const colorsSchema = z.strictObject({
  background: hex,
  text: hex,
  accent: hex,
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

interface FontFile { url: string, weight: string }

/** I file di un font: uno solo se è variabile o del cliente, altrimenti uno per peso. */
export function fontFiles(font: ThemeFont): FontFile[] {
  if (typeof font !== 'string') return [{ url: `/media/font/${font.file}`, weight: '100 900' }]
  const info = FONTS[font]
  if (!('files' in info)) return [{ url: `/fonts/${font}.woff2`, weight: info.weight }]
  return info.files.map(weight => ({ url: `/fonts/${font}-${weight}.woff2`, weight: `${weight}` }))
}

/** CSS del cliente: font e variabili usate da tutti i template. */
export function themeCss(theme: Theme): string {
  const { background, text, accent } = theme.colors
  const face = (alias: string, font: ThemeFont) => fontFiles(font).map(({ url, weight }) =>
    `@font-face{font-family:"${alias}";src:url("${url}") format("woff2");font-weight:${weight};font-display:swap}`).join('')
  const fallback = (font: ThemeFont) => typeof font === 'string' ? FONTS[font].fallback : 'sans-serif'
  const onAccent = ['#ffffff', '#000000'].sort((a, b) => contrast(b, accent) - contrast(a, accent))[0]
  // Un accento troppo chiaro va bene come fondo, ma non per scrivere.
  const accentText = contrast(accent, background) >= 4.5 ? accent : text

  // Fondo di schede e pulsanti: poco più chiaro dello sfondo, con la stessa tinta.
  const surface = `color-mix(in srgb,#ffffff ${luminance(background) < 0.18 ? 7 : 65}%,${background})`

  return face('Titoli', theme.fonts.heading) + face('Testi', theme.fonts.body)
    + `:root{--bg:${background};--text:${text};--accent:${accent};--on-accent:${onAccent};--accent-text:${accentText};`
    + `--muted:color-mix(in srgb,${text} 74%,${background});--line:color-mix(in srgb,${text} 16%,${background});--surface:${surface};`
    + `--font-heading:"Titoli",${fallback(theme.fonts.heading)};--font-body:"Testi",${fallback(theme.fonts.body)};`
    // Un font con un solo peso resta com'è disegnato: il browser non lo ingrossa.
    + 'font-synthesis-weight:none}'
}
