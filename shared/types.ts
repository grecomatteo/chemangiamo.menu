import type { Allergen, Tag } from './allergens'
import type { Price } from './schemas'
import type { Signature } from './plans'
import type { TemplateKey, Theme } from './theme'

/** piena: foto normale; ritaglio: piatto senza sfondo; tonda: ritaglio di un piatto rotondo visto dall'alto. */
export type PhotoShape = 'piena' | 'ritaglio' | 'tonda'
export interface Photo { id: string, width: number, height: number, shape: PhotoShape }

export interface MenuItem {
  id: string
  name: string
  description: string
  prices: Price[]
  allergens: Allergen[] | null
  tags: Tag[]
  soldOut: boolean
  photo: Photo | null
}

export interface MenuSection {
  id: string
  name: string
  description: string
  items: MenuItem[]
}

/** Tutto ciò che un template riceve. Non contiene dati riservati. */
export interface PublicMenu {
  restaurant: {
    name: string
    tagline: string
    address: string
    phone: string
    hours: string
    instagram: string
    coverChargeCents: number | null
    note: string
    logo: Photo | null
    cover: Photo | null
  }
  template: TemplateKey
  theme: Theme
  signature: Signature
  draft: boolean
  /** Versione dell'immagine dei link condivisi: cambia con logo, copertina, nome o tema. */
  preview: string
  sections: MenuSection[]
}

export interface AdminItem extends MenuItem { sectionId: string, visible: boolean }
export interface AdminSection extends Omit<MenuSection, 'items'> { visible: boolean, items: AdminItem[] }
