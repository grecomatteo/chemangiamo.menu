import { describe, expect, it } from 'vitest'
import { searchSections } from '../app/templates/vetrina/search'
import type { MenuItem, MenuSection } from '../shared/types'

const item = (name: string, description = ''): MenuItem =>
  ({ id: name, name, description, prices: [], allergens: null, tags: [], soldOut: false, photo: null })
const sections: MenuSection[] = [
  { id: 'a', name: 'Fritti', description: '', items: [item('Purè fritto'), item('Patatine', 'Con cheddar e bacon')] },
  { id: 'b', name: 'Dolci', description: '', items: [item('Brownie')] },
]
const found = (query: string) => searchSections(sections, query).map(s => s.items.map(i => i.name))

describe('ricerca nel menu', () => {
  it('ignora accenti e maiuscole e toglie le sezioni vuote', () => {
    expect(found('PURE')).toEqual([['Purè fritto']])
  })
  it('cerca tutte le parole anche nella descrizione', () => {
    expect(found('bacon patatine')).toEqual([['Patatine']])
    expect(found('bacon brownie')).toEqual([])
  })
  it('senza testo mostra tutto', () => {
    expect(found('  ')).toEqual([['Purè fritto', 'Patatine'], ['Brownie']])
  })
})
