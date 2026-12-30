import { describe, expect, it } from 'vitest'
import { buildSlides, findSlide } from '../app/templates/giostra/slides'
import { counterColors } from '../app/templates/giostra/counter'
import { FONT_WIDTHS, LETTERS } from '../shared/fontWidths'
import { FONT_KEYS } from '../shared/fonts'
import { fitLines, textWidth } from '../shared/lettering'
import type { Theme } from '../shared/theme'
import type { MenuItem, MenuSection } from '../shared/types'

const item = (id: string, photo = true): MenuItem =>
  ({ id, name: id, description: '', prices: [], allergens: null, tags: [], soldOut: false, photo: photo ? { id: `foto-${id}`, width: 4, height: 3, shape: 'ritaglio' } : null })
const section = (id: string, items: MenuItem[]): MenuSection => ({ id, name: id, description: '', items })

describe('schermate della giostra', () => {
  const slides = buildSlides([section('panini', [item('a'), item('b', false), item('c')]), section('vuota', []), section('bere', [item('acqua', false), item('cola', false)])])
  it('un piatto con foto per schermata, gli altri in un elenco in fondo alla categoria', () => {
    expect(slides.map(({ item, list, first }) => [item?.id ?? list!.map(({ id }) => id), first])).toEqual([['a', true], ['c', false], [['b'], false], [['acqua', 'cola'], true]])
  })
  it('trova piatti e categorie, anche negli elenchi', () => {
    expect(['c', 'b', 'bere', 'cola', 'boh'].map(id => findSlide(slides, id))).toEqual([1, 2, 3, 3, -1])
  })
})

it('scacchi e prezzo si vedono sul bancone', () => {
  const colors = (accent: string) => counterColors({ colors: { background: '#2242bd', text: '#fff3dd', accent } } as Theme)
  expect(colors('#e5401a')).toEqual({ '--check': '#e5401a', '--price': '#e5401a' })
  expect(colors('#ffeeaa')).toEqual({ '--check': '#2242bd', '--price': '#2242bd' })
})

describe('nomi che riempiono la riga', () => {
  it('ogni font ha le sue misure', () => {
    for (const key of FONT_KEYS) expect(FONT_WIDTHS[key]).toHaveLength([...LETTERS].length)
  })
  it('sceglie le righe che fanno il nome più grande', () => {
    expect(fitLines('SMASH DELLA CASA', 'anton', { height: 0.6 }).lines).toEqual(['SMASH', 'DELLA CASA'])
    expect(fitLines('SMASH DELLA CASA', 'anton', { height: 0.1 }).lines).toEqual(['SMASH DELLA CASA'])
    expect(fitLines('  ', 'anton', { height: 1 }).lines).toEqual([])
  })
  it('non perde parole e non supera le righe chieste', () => {
    const name = 'Tagliata di manzo podolico con rucola selvatica e scaglie di grana'
    for (const max of [1, 2, 3, 7]) {
      const { lines, widest } = fitLines(name, 'poppins', { height: 1, max })
      expect(lines.length).toBeLessThanOrEqual(max)
      expect(lines.join(' ')).toBe(name)
      expect(widest).toBeCloseTo(Math.max(...lines.map(line => textWidth(line, 'poppins'))))
    }
  })
  it('un font del cliente non esce dalla riga', () => {
    expect(textWidth('MENU', { name: 'Suo', file: 'x.woff2' })).toBeGreaterThan(textWidth('MENU', 'anton'))
  })
})
