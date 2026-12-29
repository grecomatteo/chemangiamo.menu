import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { buildBlocks } from '../app/templates/tinte/blocks'
import { photoShape } from '../server/services/photos'
import { fieldColors } from '../shared/palette'
import type { Theme } from '../shared/theme'
import { contrast } from '../shared/theme'
import type { MenuItem, MenuSection } from '../shared/types'

const item = (id: string, photo = true): MenuItem =>
  ({ id, name: id, description: '', prices: [], allergens: null, tags: [], soldOut: false, photo: photo ? { id: `foto-${id}`, width: 4, height: 3, shape: 'piena' } : null })
const section = (id: string, items: MenuItem[]): MenuSection => ({ id, name: id, description: '', items })

describe('campi del template tinte', () => {
  const blocks = buildBlocks([
    section('pizze', [item('a'), item('b', false), item('c'), item('d')]),
    section('vuota', []),
    section('bibite', [item('acqua', false), item('cola', false)]),
    section('dolci', [item('babà'), item('torta')]),
  ], 5)
  it('prima i piatti con foto, poi un solo elenco: nessuno si perde', () => {
    expect(blocks.map(({ dishes, rest }) => [dishes.map(({ item }) => item.id), rest?.items.map(({ id }) => id)])).toEqual([
      [['a', 'c', 'd'], ['b']], [[], ['acqua', 'cola']], [['babà', 'torta'], undefined],
    ])
  })
  it('due campi vicini non hanno mai lo stesso colore', () => {
    const fields = blocks.flatMap(({ dishes, rest }) => [...dishes.map(({ field }) => field), ...rest ? [rest.field] : []])
    expect(fields.every((field, i) => field !== fields[i + 1])).toBe(true)
  })
})

describe('colori dei campi', () => {
  const theme = (background: string, text: string, accent: string, fields?: string[]) =>
    ({ colors: { background, text, accent, fields }, fonts: { heading: 'archivo', body: 'archivo' } }) as Theme
  it.each(['#e8452f', '#1f5b3a', '#ffb55e', '#1d5fd1', '#c2185b', '#111111', '#ffffff', '#808080'])('con l’accento %s il testo si legge ovunque', (accent) => {
    for (const themed of [theme('#fff1d6', '#2b0d08', accent), theme('#10151c', '#f4f6f8', accent)]) {
      const colors = fieldColors(themed)
      expect(colors).toHaveLength(5)
      for (const { background, text } of colors) {
        expect(background).toMatch(/^#[0-9a-f]{6}$/)
        expect(contrast(background, text)).toBeGreaterThanOrEqual(4.5)
      }
    }
  })
  it('usa i colori del locale, se li ha', () => {
    const own = ['#102030', '#ffeeaa', '#cc3344', '#ffffff']
    expect(fieldColors(theme('#ffffff', '#111111', '#cc3344', own)).map(({ background }) => background)).toEqual(own)
  })
})

describe('forma della foto', () => {
  const drawn = (shape: string, width = 200, height = 200) =>
    sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${shape}</svg>`)).webp().toBuffer()
  it('riconosce piena, ritaglio e tonda', async () => {
    expect(await photoShape(await sharp({ create: { width: 20, height: 20, channels: 3, background: '#a33' } }).webp().toBuffer())).toBe('piena')
    expect(await photoShape(await drawn('<rect width="200" height="200" rx="12"/>'))).toBe('piena')
    expect(await photoShape(await drawn('<circle cx="100" cy="100" r="98"/>'))).toBe('tonda')
    expect(await photoShape(await drawn('<ellipse cx="140" cy="100" rx="138" ry="98"/>', 280))).toBe('ritaglio')
    expect(await photoShape(await drawn('<path d="M20 90Q100-40 180 90V180Q100 200 20 180Z"/>'))).toBe('ritaglio')
  })
})
