import type { MenuSection } from '../../../shared/types'

const normalize = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

/** Tiene i piatti che contengono tutte le parole cercate, nel nome o nella descrizione. */
export function searchSections(sections: MenuSection[], query: string): MenuSection[] {
  const words = normalize(query).split(/\s+/).filter(Boolean)
  if (!words.length) return sections
  return sections
    .map(section => ({
      ...section,
      items: section.items.filter((item) => {
        const text = normalize(`${item.name} ${item.description}`)
        return words.every(word => text.includes(word))
      }),
    }))
    .filter(section => section.items.length)
}
