const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' })

export function formatPrice(cents: number): string {
  return euro.format(cents / 100)
}

/** "8", "8,5", "8.50" e "€ 8,50" diventano centesimi. Restituisce null se il testo non è un prezzo. */
export function parsePrice(input: string): number | null {
  const text = input.replace(/€/g, '').trim()
  const match = /^(\d{1,4})(?:[.,](\d{1,2}))?$/.exec(text)
  if (!match) return null
  return Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'))
}

export function priceToInput(cents: number): string {
  return (cents / 100).toFixed(2).replace('.', ',')
}
