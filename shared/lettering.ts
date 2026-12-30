import { FONT_WIDTHS, LETTERS } from './fontWidths'
import type { ThemeFont } from './theme'

/* Titoli che riempiono la riga: quanto è largo un nome e dove va a capo. Si calcola anche sul server, così la pagina non si muove. */

const PLACE = new Map([...LETTERS].map((letter, i) => [letter, i]))
/** Per i font caricati dal cliente, e per le lettere che non conosciamo: larga quanto basta per non uscire. */
const UNKNOWN = 74

/** Larghezza di una riga, in corpi del carattere: 3 vuol dire tre volte il corpo. */
export function textWidth(text: string, font: ThemeFont): number {
  const widths = typeof font === 'string' ? FONT_WIDTHS[font] : undefined
  return [...text].reduce((sum, letter) => sum + (widths?.[PLACE.get(letter) ?? -1] ?? UNKNOWN), 0) / 100
}

export interface Lines { lines: string[], /** Larghezza della riga più lunga, in corpi. */ widest: number }

/**
 * Divide un nome nelle righe che lo fanno più grande in uno spazio largo 1 e alto `height`.
 * `leading` è l'interlinea. Non spezza mai le parole.
 */
export function fitLines(name: string, font: ThemeFont, { height, leading = 1, max = 5 }: { height: number, leading?: number, max?: number }): Lines {
  const words = name.split(/\s+/).filter(Boolean)
  if (!words.length) return { lines: [], widest: 1 }
  let best: Lines & { size: number } | undefined
  for (let count = 1; count <= Math.min(max, words.length); count++) {
    const lines = balance(words, count, font)
    const widest = Math.max(...lines.map(line => textWidth(line, font)))
    const size = Math.min(1 / widest, height / (count * leading))
    if (!best || size > best.size * 1.001) best = { lines, widest, size }
  }
  return { lines: best!.lines, widest: best!.widest }
}

/** Le parole in `count` righe, con la più lunga più corta possibile. */
function balance(words: string[], count: number, font: ThemeFont): string[] {
  const line = (from: number, to: number) => words.slice(from, to).join(' ')
  // cost[i]: la riga più larga, sistemando le prime i parole; cut: dove comincia l'ultima riga.
  let cost = words.map((_, i) => textWidth(line(0, i + 1), font))
  const cuts: number[][] = [words.map(() => 0)]
  for (let row = 1; row < count; row++) {
    const cut: number[] = []
    cost = words.map((_, i) => {
      let least = Infinity
      for (let from = row; from <= i; from++) {
        const width = Math.max(cost[from - 1]!, textWidth(line(from, i + 1), font))
        if (width < least) {
          least = width
          cut[i] = from
        }
      }
      return least
    })
    cuts.push(cut)
  }
  const lines: string[] = []
  let end = words.length
  for (let row = count - 1; row >= 0; row--) {
    const from = cuts[row]![end - 1]!
    lines.unshift(line(from, end))
    end = from
  }
  return lines
}
