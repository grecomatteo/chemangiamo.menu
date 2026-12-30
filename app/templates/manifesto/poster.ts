import { fitLines, textWidth } from '../../../shared/lettering'
import type { ThemeFont } from '../../../shared/theme'
import { syllables } from '../../landing/sign'

/** Una riga del manifesto. Ognuna ha la sua grandezza, così tutte toccano i due bordi. */
export interface PosterLine {
  text: string
  /** `--w`: larghezza in corpi. `--share`: quanta altezza prende sul totale, da 0 a 1. */
  style: { '--w': number, '--share': number }
}

export function posterLines(name: string, font: ThemeFont, { height = 1.1, split = false } = {}): PosterLine[] {
  const halves = split ? halve(name, font) : undefined
  const lines = halves ?? fitLines(name, font, { height, leading: 0.95, max: 5 }).lines
  const widths = lines.map(line => textWidth(line, font))
  const total = widths.reduce((sum, width) => sum + 1 / width, 0)
  return lines.map((text, i) => ({ text, style: { '--w': widths[i]!, '--share': 1 / widths[i]! / total } }))
}

/** Un nome di una sola parola lunga va su due righe, tagliato tra due sillabe nel punto più vicino a metà. */
function halve(name: string, font: ThemeFont): [string, string] | undefined {
  if (name.length < 8 || !/^\p{L}+$/u.test(name)) return
  let best: { halves: [string, string], gap: number } | undefined
  let end = 0
  for (const part of syllables(name.toUpperCase()).slice(0, -1)) {
    end += part.length
    const halves: [string, string] = [name.slice(0, end), name.slice(end)]
    const gap = Math.abs(textWidth(halves[0], font) - textWidth(halves[1], font))
    if (!best || gap < best.gap) best = { halves, gap }
  }
  return best?.halves
}
