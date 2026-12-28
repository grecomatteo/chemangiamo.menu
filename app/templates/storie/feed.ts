import type { MenuItem, MenuSection, Photo } from '../../../shared/types'

export interface DishSlide { kind: 'dish', id: string, section: MenuSection, item: MenuItem, position: number, total: number }
export interface ListSlide { kind: 'list', id: string, section: MenuSection, items: MenuItem[] }
export type Slide = DishSlide | ListSlide

/**
 * Le schermate da scorrere: una per ogni piatto con foto.
 * I piatti senza foto di una sezione stanno insieme in un elenco, dopo gli altri.
 */
export function buildSlides(sections: MenuSection[]): Slide[] {
  return sections.flatMap((section) => {
    const dishes = section.items.filter(item => item.photo)
    const rest = section.items.filter(item => !item.photo)
    const slides: Slide[] = dishes.map((item, index) =>
      ({ kind: 'dish', id: item.id, section, item, position: index + 1, total: dishes.length }))
    if (rest.length) slides.push({ kind: 'list', id: `elenco-${section.id}`, section, items: rest })
    return slides
  })
}

/** La schermata di un piatto o la prima di una sezione. -1 se l'id non esiste più. */
export function findSlide(slides: Slide[], id: string): number {
  return slides.findIndex(slide => slide.id === id || slide.section.id === id
    || (slide.kind === 'list' && slide.items.some(item => item.id === id)))
}

/** Le foto che scorrono nella scheda di una sezione, al massimo tre. */
export function storyPhotos(section: MenuSection): Photo[] {
  return section.items.flatMap(({ photo }) => photo ?? []).slice(0, 3)
}

/** Una foto in formato storia riempie lo schermo. Le altre stanno in alto, con il testo sotto. */
export const isStory = (photo: Photo) => photo.width / photo.height <= .8
