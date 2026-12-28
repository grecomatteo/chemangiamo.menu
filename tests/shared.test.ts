import { describe, expect, it } from 'vitest'
import { formatPrice, parsePrice, priceToInput } from '../shared/price'
import { matchHost } from '../shared/tenant'
import { colorsSchema, themeCss, themeSchema } from '../shared/theme'

describe('sottodomini', () => {
  const match = (host?: string) => matchHost(host, 'chemangiamo.menu')

  it('riconosce cliente e sito generale', () => {
    expect(match('pizzeria.chemangiamo.menu')).toEqual({ kind: 'restaurant', slug: 'pizzeria' })
    expect(match('Da-Gino.CheMangiamo.menu:443')).toEqual({ kind: 'restaurant', slug: 'da-gino' })
    expect(match('chemangiamo.menu')).toEqual({ kind: 'root' })
    expect(match('www.chemangiamo.menu')).toEqual({ kind: 'root' })
  })

  it.each([undefined, '', 'altro.it', 'chemangiamo.menu.altro.it', 'finto-chemangiamo.menu', 'a.b.chemangiamo.menu', 'admin.chemangiamo.menu', '-a.chemangiamo.menu'])(
    'rifiuta %s', host => expect(match(host)).toEqual({ kind: 'unknown' }),
  )
})

describe('prezzi', () => {
  it.each([['8', 800], ['8,5', 850], ['8.50', 850], ['€ 12,05', 1205], ['0', 0]])('legge %s', (text, cents) => {
    expect(parsePrice(text)).toBe(cents)
  })
  it.each(['', 'gratis', '-3', '8,505', '1.200,00', '8,'])('rifiuta "%s"', text => expect(parsePrice(text)).toBeNull())
  it('scrive il prezzo all’italiana', () => {
    expect(formatPrice(850)).toBe('8,50\u00A0€')
    expect(parsePrice(priceToInput(1205))).toBe(1205)
  })
})

describe('tema', () => {
  const colors = { background: '#ffffff', text: '#1c1a19', accent: '#ffd400' }

  it('rifiuta colori illeggibili', () => {
    expect(colorsSchema.safeParse(colors).success).toBe(true)
    expect(colorsSchema.safeParse({ ...colors, text: '#aaaaaa' }).success).toBe(false)
  })
  it('non scrive testo con un accento troppo chiaro', () => {
    const css = themeCss({ colors, fonts: { heading: 'oswald', body: 'nunito' } })
    expect(css).toContain('--accent-text:#1c1a19')
    expect(css).toContain('--on-accent:#000000')
  })
  it('non lascia passare CSS o HTML nei valori', () => {
    const font = { name: 'x"}</style>', file: 'x.woff2' }
    expect(themeSchema.safeParse({ colors, fonts: { heading: font, body: 'nunito' } }).success).toBe(false)
    expect(colorsSchema.safeParse({ ...colors, accent: 'red;}' }).success).toBe(false)
  })
})
