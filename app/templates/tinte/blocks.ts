import type { MenuItem, MenuSection } from '../../../shared/types'

/** Una sezione: prima i piatti con foto, un campo di colore ciascuno, poi un solo elenco per gli altri. */
export interface Block {
  section: MenuSection
  dishes: { item: MenuItem, field: number }[]
  rest: { items: MenuItem[], field: number } | null
}

/** I colori girano senza ripartire a ogni sezione: due campi vicini non sono mai uguali. */
export function buildBlocks(sections: MenuSection[], colors: number): Block[] {
  let next = 0
  const field = () => next++ % colors
  return sections.filter(({ items }) => items.length).map((section) => {
    const dishes = section.items.filter(({ photo }) => photo).map(item => ({ item, field: field() }))
    const rest = section.items.filter(({ photo }) => !photo)
    return { section, dishes, rest: rest.length ? { items: rest, field: field() } : null }
  })
}

/** Lettere della parola più lunga: decide quanto può essere grande un nome senza spezzarsi. */
export function longestWord(name: string): number {
  return Math.max(...name.split(/\s+/).map(word => word.length))
}
