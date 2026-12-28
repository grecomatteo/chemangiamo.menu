import { parsePrice } from './price'
import type { ImportInput, Price } from './schemas'

type Section = ImportInput['sections'][number]

// "Margherita ..... € 7,50": nome, eventuali puntini, prezzo. Senza decimali né € il prezzo ha al massimo 3 cifre: 2019 è un'annata.
const PRICED = /^(.+?)[\s.…·_–—-]+(?:(?:€|euro)\s*(\d{1,4}(?:[.,]\d{1,2})?)|(\d{1,4}(?:[.,]\d{1,2})?)\s*(?:€|euro)|(\d{1,4}[.,]\d{1,2}|\d{1,3}))$/i

// Più formati sulla stessa riga: "Patatine piccola 2,00 - grande 3,00", "Peroni 33 cl 2,00 / 66 cl 3,00", "Bufala 8,00 / 10,00".
const AMOUNT = /(?:€\s*)?(?<![\d.,])(\d{1,3}[.,]\d{2})(?!\d|\s*(?:cl|ml|lt?|gr?|kg|%)\b)(?:\s*(?:€|euro))?/gi
const SIZE = /(?:\d+(?:[.,]\d+)?\s*(?:cl|ml|lt?|gr?|kg|pz|pezzi)|piccol[aeio]|medi[aeio]|grand[ei]|normal[ei]|maxi|baby|calice|bottiglia|caraffa|lattina|spina|mezz[ao]|inter[ao]|singol[ao]|doppi[ao])(?:\s*\([^)]{1,6}\))?$/i
const trimSeparators = (text: string) => text.replace(/^[\s/|·•.…,;:_–—-]+|[\s/|·•.…,;:_–—-]+$/g, '')

function readFormats(text: string): { name: string, prices: Price[] } | null {
  const amounts = [...text.matchAll(AMOUNT)]
  const last = amounts.at(-1)
  if (amounts.length < 2 || amounts.length > 6 || last!.index + last![0].length !== text.length) return null
  const labels = amounts.map((match, i) => {
    const previous = amounts[i - 1]
    return trimSeparators(text.slice(previous ? previous.index + previous[0].length : 0, match.index))
  })
  // Un testo lungo tra due prezzi è una frase, non il nome di un formato.
  if (!labels[0] || labels.slice(1).some(label => label.length > 24)) return null
  const size = SIZE.exec(labels[0])?.[0] ?? ''
  const name = trimSeparators(labels[0].slice(0, labels[0].length - size.length))
  if (!name) return null
  return { name, prices: amounts.map((match, i) => ({ label: i ? labels[i]! : size, cents: parsePrice(match[1]!)! })) }
}

interface Line { text: string, name: string, prices: Price[], startsBlock: boolean, endsBlock: boolean }

function readLines(source: string): Line[] {
  const raw = source.split(/\r?\n/).map(line => line.replace(/\s+/g, ' ').trim())
  return raw.flatMap((text, i) => {
    if (!text) return []
    const block = { text, startsBlock: !raw[i - 1], endsBlock: !raw[i + 1] }
    const formats = readFormats(text)
    if (formats) return [{ ...block, ...formats }]
    const match = PRICED.exec(text)
    const cents = match ? parsePrice(match[2] ?? match[3] ?? match[4] ?? '') : null
    return [{ ...block, name: cents === null ? text : match![1]!, prices: cents === null ? [] : [{ label: '', cents }] }]
  })
}

/** Una categoria: "# Primi", "Primi:", "PRIMI", oppure una riga senza prezzo in testa a un blocco. */
function sectionName({ text, prices, startsBlock, endsBlock }: Line): string | null {
  if (text.startsWith('#')) return text.replace(/^#+\s*/, '') || null
  if (prices.length || text.length > 60) return null
  if (text.endsWith(':')) return text.slice(0, -1).trim()
  const isUpper = /\p{Lu}{3}/u.test(text) && text === text.toUpperCase()
  if (isUpper || (startsBlock && !endsBlock)) return isUpper ? text[0] + text.slice(1).toLowerCase() : text
  return null
}

function toItem({ name, prices }: Line): Section['items'][number] {
  // "Margherita - pomodoro, mozzarella" oppure "Margherita: pomodoro, mozzarella"
  const [, title, description] = /^(.+?)(?: [-–—] |: )(.+)$/.exec(name) ?? [null, name, '']
  return { name: title!.trim().slice(0, 120), description: description!.trim().slice(0, 600), prices }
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
    const hasPrices = lines.some(line => line.prices.length)
    const items: Section['items'] = []
    for (const line of lines) {
      const last = items.at(-1)
      // Dove ci sono prezzi, una riga senza prezzo descrive il piatto sopra. Dove non ce ne sono, ogni riga è un piatto.
      if (hasPrices && !line.prices.length && last) last.description = `${last.description} ${line.text}`.trim().slice(0, 600)
      else items.push(toItem(line))
    }
    return { name, items }
  }).filter(section => section.items.length)
}
