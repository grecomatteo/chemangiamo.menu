import type { Theme } from './theme'
import { contrast } from './theme'

/* I campi di colore dei template `tinte` e `divisori`: i colori del cliente, più qualche tinta che ci sta bene accanto. */

export interface Field { background: string, text: string }

/** Tinta di un colore, in gradi, nello spazio OKLab: lì i colori girano senza sembrare più chiari o più scuri. */
function hueOf(color: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = Number.parseInt(color.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return Math.atan2(0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s) * 180 / Math.PI
}

/** Un colore da chiarezza, forza e tinta. Se lo schermo non può mostrarlo, si smorza finché rientra. */
function color(lightness: number, chroma: number, hue: number): string {
  const a = chroma * Math.cos(hue * Math.PI / 180)
  const b = chroma * Math.sin(hue * Math.PI / 180)
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
  if (chroma > 0.01 && rgb.some(c => c < -0.001 || c > 1.001)) return color(lightness, chroma - 0.01, hue)
  return `#${rgb.map((value) => {
    const c = Math.min(1, Math.max(0, value))
    const gamma = c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055
    return Math.round(gamma * 255).toString(16).padStart(2, '0')
  }).join('')}`
}

/** Burro, rosa, pistacchio, pesca. */
const LIGHT = [90, 5, 128, 58]
/** Basilico, vinaccia. */
const DARK = [155, 15]

/** I colori dei campi, nell'ordine in cui si alternano. Il testo sopra è sempre leggibile. */
export function fieldColors({ colors }: Theme): Field[] {
  const { background, text, accent } = colors
  const hue = hueOf(accent)
  // Lontane almeno 24 gradi dall'accento, altrimenti sembrerebbero lo stesso colore venuto male.
  const apart = (other: number) => Math.abs((other - hue + 540) % 360 - 180) >= 24
  const [first, second] = LIGHT.filter(apart) as [number, number]
  const fields = colors.fields ?? [accent, color(0.87, 0.14, first), color(0.82, 0.1, second), color(0.45, 0.09, DARK.find(apart)!), background]
  return fields.map(field => readable(field, text, background))
}

/** Chiarezza, forza e tinta dei divisori: corallo, ocra, melanzana, rosa, petrolio, bosco. */
const DIVIDERS: [number, number, number][] = [[0.54, 0.17, 33], [0.79, 0.14, 82], [0.32, 0.09, 340], [0.79, 0.09, 15], [0.42, 0.08, 215], [0.42, 0.08, 155]]

/** I colori dei fogli del template `divisori`: accento del cliente e quattro tinte da cartoleria lontane dall'accento. */
export function dividerColors({ colors }: Theme): Field[] {
  const { background, text, accent } = colors
  const hue = hueOf(accent)
  const others = DIVIDERS.filter(([, , other]) => Math.abs((other - hue + 540) % 360 - 180) >= 24).slice(0, 4)
  return (colors.fields ?? [accent, ...others.map(tint => color(...tint))]).map(field => readable(field, text, background))
}

/** Sopra un colore si scrive con il testo o lo sfondo del cliente; se non si legge, in bianco o in nero. */
function readable(field: string, text: string, background: string): Field {
  const own = [text, background].sort((a, b) => contrast(b, field) - contrast(a, field))[0]!
  const plain = contrast('#ffffff', field) > contrast('#000000', field) ? '#ffffff' : '#000000'
  return { background: field, text: contrast(own, field) >= 4.5 ? own : plain }
}
