import { describe, expect, it } from 'vitest'
import { buildSlides, findSlide, isStory, storyPhotos } from '../app/templates/storie/feed'
import type { MenuItem, MenuSection } from '../shared/types'

const item = (id: string, photo = true): MenuItem =>
  ({ id, name: id, description: '', prices: [], allergens: null, tags: [], soldOut: false, photo: photo ? { id: `foto-${id}`, width: 4, height: 3 } : null })
const sections: MenuSection[] = [
  { id: 'pizze', name: 'Pizze', description: '', items: [item('a'), item('b', false), item('c'), item('d'), item('e')] },
  { id: 'vuota', name: 'Vuota', description: '', items: [] },
  { id: 'bibite', name: 'Bibite', description: '', items: [item('acqua', false), item('cola', false)] },
]
const slides = buildSlides(sections)

describe('schermate del template storie', () => {
  it('una per piatto con foto, poi un solo elenco per quelli senza', () => {
    expect(slides.map(({ id }) => id)).toEqual(['a', 'c', 'd', 'e', 'elenco-pizze', 'elenco-bibite'])
    expect(slides[1]).toMatchObject({ position: 2, total: 4 })
  })
  it('ogni piatto del menu si trova in una schermata', () => {
    expect(sections.flatMap(({ items }) => items).every(({ id }) => findSlide(slides, id) >= 0)).toBe(true)
  })
  it('apre una sezione dalla prima schermata e ignora gli id sconosciuti', () => {
    expect(findSlide(slides, 'pizze')).toBe(0)
    expect(findSlide(slides, 'cola')).toBe(5)
    expect(findSlide(slides, 'sparito')).toBe(-1)
  })
  it('nella scheda della sezione mostra al massimo tre foto', () => {
    expect(storyPhotos(sections[0]!).map(({ id }) => id)).toEqual(['foto-a', 'foto-c', 'foto-d'])
  })
  it('a tutto schermo vanno solo le foto in formato storia', () => {
    const shapes = [[9, 16], [3, 4], [1, 1], [4, 3]].map(([width, height]) => isStory({ id: 'f', width: width!, height: height! }))
    expect(shapes).toEqual([true, true, false, false])
  })
})
