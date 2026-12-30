import type { MenuItem, MenuSection } from '../../../shared/types'

/** Una schermata della giostra: un piatto con la foto, oppure l'elenco di quelli che non l'hanno. */
export interface Slide {
  id: string
  section: MenuSection
  /** La prima schermata della categoria: ci porta il nome in alto. */
  first: boolean
  item?: MenuItem
  list?: MenuItem[]
}

export function buildSlides(sections: MenuSection[]): Slide[] {
  return sections.flatMap((section) => {
    const list = section.items.filter(({ photo }) => !photo)
    const slides: Omit<Slide, 'first'>[] = section.items.filter(({ photo }) => photo).map(item => ({ id: item.id, section, item }))
    if (list.length) slides.push({ id: `${section.id}-elenco`, section, list })
    return slides.map((slide, i) => ({ ...slide, first: i === 0 }))
  })
}

/** Dove sta un piatto o una categoria. -1 se non c'è. */
export function findSlide(slides: Slide[], id: string): number {
  return slides.findIndex(({ section, item, list }) => section.id === id || item?.id === id || list?.some(other => other.id === id))
}
