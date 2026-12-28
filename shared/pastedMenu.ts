import type { ImportInput } from './schemas'
import { parsePrice } from './price'

type Section = ImportInput['sections'][number]

// "Margherita ..... € 7,50": nome, eventuali puntini, prezzo. Senza decimali né € il prezzo ha al massimo 3 cifre: 2019 è un'annata.
const PRICED = /^(.+?)[\s.…·_–—-]+(?:(?:€|euro)\s*(\d{1,4}(?:[.,]\d{1,2})?)|(\d{1,4}(?:[.,]\d{1,2})?)\s*(?:€|euro)|(\d{1,4}[.,]\d{1,2}|\d{1,3}))$/i

interface Line { text: string, name: string, cents: number | null, startsBlock: boolean, endsBlock: boolean }

function readLines(source: string): Line[] {
  const raw = source.split(/\r?\n/).map(line => line.replace(/\s+/g, ' ').trim())
  return raw.flatMap((text, i) => {
    if (!text) return []
    const match = PRICED.exec(text)
    const cents = match ? parsePrice(match[2] ?? match[3] ?? match[4] ?? '') : null
    return [{ text, name: cents === null ? text : match![1]!, cents, startsBlock: !raw[i - 1], endsBlock: !raw[i + 1] }]
  })
}

/** Una categoria: "# Primi", "Primi:", "PRIMI", oppure una riga senza prezzo in testa a un blocco. */
function sectionName({ text, cents, startsBlock, endsBlock }: Line): string | null {
  if (text.startsWith('#')) return text.replace(/^#+\s*/, '') || null
  if (cents !== null || text.length > 60) return null
  if (text.endsWith(':')) return text.slice(0, -1).trim()
  const isUpper = /\p{Lu}{3}/u.test(text) && text === text.toUpperCase()
  if (isUpper || (startsBlock && !endsBlock)) return isUpper ? text[0] + text.slice(1).toLowerCase() : text
  return null
}

function toItem({ name, cents }: Line): Section['items'][number] {
  // "Margherita - pomodoro, mozzarella" oppure "Margherita: pomodoro, mozzarella"
  const [, title, description] = /^(.+?)(?: [-–—] |: )(.+)$/.exec(name) ?? [null, name, '']
  return { name: title!.trim().slice(0, 120), description: description!.trim().slice(0, 600), cents }
}

/** Trasforma un menu copiato da PDF, Word o WhatsApp in categorie e piatti, da controllare prima di salvare. */
export function readPastedMenu(source: string): Section[] {
  const groups: { name: string, lines: Line[] }[] = []
  for (const line of readLines(source)) {
    const name = sectionName(line)
    if (name) groups.push({ name: name.slice(0, 80), lines: [] })
    else if (groups.length) groups.at(-1)!.lines.push(line)
    else groups.push({ name: 'Menu', lines: [line] })
  }
  return groups.map(({ name, lines }) => {
    const hasPrices = lines.some(line => line.cents !== null)
    const items: Section['items'] = []
    for (const line of lines) {
      const last = items.at(-1)
      // Dove ci sono prezzi, una riga senza prezzo descrive il piatto sopra. Dove non ce ne sono, ogni riga è un piatto.
      if (hasPrices && line.cents === null && last) last.description = `${last.description} ${line.text}`.trim().slice(0, 600)
      else items.push(toItem(line))
    }
    return { name, items }
  }).filter(section => section.items.length)
}
