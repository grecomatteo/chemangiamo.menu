import { parsePrice, priceToInput } from '#shared/price'
import type { Price } from '#shared/schemas'

/** I prezzi mentre si scrivono: testo libero, controllato solo al salvataggio. */
export interface PriceRow { label: string, price: string }

export const toPriceRows = (prices: Price[]): PriceRow[] =>
  prices.length ? prices.map(({ label, cents }) => ({ label, price: priceToInput(cents) })) : [{ label: '', price: '' }]

/** Lancia un errore con un messaggio per il ristoratore se un prezzo non si capisce. */
export function readPriceRows(rows: PriceRow[]): Price[] {
  const prices = rows.filter(row => row.price.trim() || row.label.trim()).map((row) => {
    const cents = parsePrice(row.price)
    if (cents === null) throw new Error(row.price.trim() ? `“${row.price}” non è un prezzo. Scrivi per esempio 8,50.` : `Manca il prezzo di “${row.label}”.`)
    return { label: row.label.trim(), cents }
  })
  if (prices.length > 1 && prices.some(price => !price.label)) throw new Error('Con più prezzi, dai un nome a ognuno: per esempio Calice e Bottiglia.')
  return prices
}
