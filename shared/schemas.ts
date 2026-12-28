import { z } from 'zod'
import { ALLERGEN_KEYS, TAG_KEYS } from './allergens'

const text = (max: number) => z.string().trim().max(max, `Massimo ${max} caratteri`)
const required = (max: number) => text(max).min(1, 'Campo obbligatorio')
const cents = z.number().int().min(0).max(999_999)

export const priceSchema = z.strictObject({
  /** Vuota se il prezzo è uno solo; altrimenti "Calice", "Maxi", ... */
  label: text(30),
  cents,
})
export type Price = z.infer<typeof priceSchema>

export const itemSchema = z.strictObject({
  sectionId: z.uuid(),
  name: required(120),
  description: text(600),
  prices: z.array(priceSchema).max(6),
  /** null = non ancora indicati; [] = nessuno dei 14. La differenza conta per chi è allergico. */
  allergens: z.array(z.enum(ALLERGEN_KEYS)).max(14).nullable(),
  tags: z.array(z.enum(TAG_KEYS)).max(TAG_KEYS.length),
  photoId: z.uuid().nullable(),
  soldOut: z.boolean(),
  visible: z.boolean(),
})
export type ItemInput = z.infer<typeof itemSchema>

export const sectionSchema = z.strictObject({
  name: required(80),
  description: text(300),
  visible: z.boolean(),
})
export type SectionInput = z.infer<typeof sectionSchema>

/** Molti piatti in una volta, letti da un testo incollato. */
export const importSchema = z.strictObject({
  sections: z.array(z.strictObject({
    name: required(80),
    items: z.array(z.strictObject({ name: required(120), description: text(600), prices: itemSchema.shape.prices })).max(500),
  })).min(1).max(60),
})
export type ImportInput = z.infer<typeof importSchema>

export const restaurantSchema = z.strictObject({
  name: required(80),
  tagline: text(120),
  address: text(160),
  phone: text(30).regex(/^[+\d\s().-]*$/, 'Usa solo numeri, spazi e +'),
  hours: text(400),
  instagram: text(30).regex(/^[\w.]*$/, 'Scrivi solo il nome utente, senza @'),
  coverChargeCents: cents.nullable(),
  note: text(500),
  logoId: z.uuid().nullable(),
  coverId: z.uuid().nullable(),
})
export type RestaurantInput = z.infer<typeof restaurantSchema>

export const orderSchema = z.strictObject({ ids: z.array(z.uuid()).min(1).max(1000) })

export const loginSchema = z.strictObject({
  email: z.string().trim().toLowerCase().max(200),
  password: z.string().min(1).max(200),
})

export const emailSchema = z.strictObject({
  password: z.string().min(1).max(200),
  email: z.string().trim().toLowerCase().max(200).pipe(z.email('Email non valida')),
})

export const PASSWORD_MIN = 10
export const passwordSchema = z.strictObject({
  current: z.string().min(1).max(200),
  next: z.string().min(PASSWORD_MIN, `Almeno ${PASSWORD_MIN} caratteri`).max(200),
})
