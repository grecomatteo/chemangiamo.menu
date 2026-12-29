import { sql } from 'drizzle-orm'
import type { AnyPgColumn } from 'drizzle-orm/pg-core'
import { boolean, check, foreignKey, index, integer, jsonb, pgTable, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core'
import type { Allergen, Tag } from '../../shared/allergens'
import type { Plan } from '../../shared/plans'
import type { Price } from '../../shared/schemas'
import type { TemplateKey, Theme } from '../../shared/theme'
import type { PhotoShape } from '../../shared/types'

/*
 * Le chiavi esterne con (id, restaurant_id) impediscono, già nel database,
 * che un piatto usi la sezione o la foto di un altro ristorante.
 */

const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow()

export const restaurants = pgTable('restaurants', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: text('slug').notNull().unique(),
  /** bozza: visibile ma non indicizzata; pubblicato; sospeso: menu e admin spenti. */
  status: text('status').$type<'bozza' | 'pubblicato' | 'sospeso'>().notNull().default('bozza'),
  /** Il pacchetto venduto: decide la firma in fondo al menu. Lo scegliamo noi, l'admin non lo cambia. */
  plan: text('plan').$type<Plan>().notNull().default('assaggio'),
  template: text('template').$type<TemplateKey>().notNull(),
  theme: jsonb('theme').$type<Theme>().notNull(),
  name: text('name').notNull(),
  tagline: text('tagline').notNull().default(''),
  address: text('address').notNull().default(''),
  phone: text('phone').notNull().default(''),
  hours: text('hours').notNull().default(''),
  instagram: text('instagram').notNull().default(''),
  coverChargeCents: integer('cover_charge_cents'),
  note: text('note').notNull().default(''),
  logoId: uuid('logo_id'),
  coverId: uuid('cover_id'),
  createdAt: createdAt(),
}, t => [
  check('restaurants_status', sql`${t.status} in ('bozza', 'pubblicato', 'sospeso')`),
  check('restaurants_plan', sql`${t.plan} in ('assaggio', 'degustazione', 'alla-carta')`),
  foreignKey({ name: 'restaurants_logo', columns: [t.logoId, t.id], foreignColumns: [photos.id as AnyPgColumn, photos.restaurantId as AnyPgColumn] }),
  foreignKey({ name: 'restaurants_cover', columns: [t.coverId, t.id], foreignColumns: [photos.id as AnyPgColumn, photos.restaurantId as AnyPgColumn] }),
])

export const photos = pgTable('photos', {
  id: uuid('id').primaryKey().defaultRandom(),
  restaurantId: uuid('restaurant_id').notNull().references((): AnyPgColumn => restaurants.id, { onDelete: 'cascade' }),
  width: integer('width').notNull(),
  height: integer('height').notNull(),
  shape: text('shape').$type<PhotoShape>().notNull().default('piena'),
  createdAt: createdAt(),
}, t => [
  check('photos_shape', sql`${t.shape} in ('piena', 'ritaglio', 'tonda')`),
  unique('photos_id_restaurant').on(t.id, t.restaurantId),
  index('photos_restaurant').on(t.restaurantId),
])

export const sections = pgTable('sections', {
  id: uuid('id').primaryKey().defaultRandom(),
  restaurantId: uuid('restaurant_id').notNull().references(() => restaurants.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  visible: boolean('visible').notNull().default(true),
  position: integer('position').notNull(),
}, t => [
  unique('sections_id_restaurant').on(t.id, t.restaurantId),
  index('sections_restaurant').on(t.restaurantId, t.position),
])

export const items = pgTable('items', {
  id: uuid('id').primaryKey().defaultRandom(),
  restaurantId: uuid('restaurant_id').notNull().references(() => restaurants.id, { onDelete: 'cascade' }),
  sectionId: uuid('section_id').notNull(),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  prices: jsonb('prices').$type<Price[]>().notNull(),
  /** null = allergeni non ancora indicati; [] = nessuno. */
  allergens: jsonb('allergens').$type<Allergen[]>(),
  tags: jsonb('tags').$type<Tag[]>().notNull(),
  photoId: uuid('photo_id'),
  soldOut: boolean('sold_out').notNull().default(false),
  visible: boolean('visible').notNull().default(true),
  position: integer('position').notNull(),
}, t => [
  foreignKey({ name: 'items_section', columns: [t.sectionId, t.restaurantId], foreignColumns: [sections.id, sections.restaurantId] }).onDelete('cascade'),
  foreignKey({ name: 'items_photo', columns: [t.photoId, t.restaurantId], foreignColumns: [photos.id, photos.restaurantId] }),
  index('items_restaurant').on(t.restaurantId, t.position),
  index('items_section_id').on(t.sectionId),
  index('items_photo_id').on(t.photoId),
])

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  /** null = operatore di Che Mangiamo: entra nell'admin di ogni ristorante. */
  restaurantId: uuid('restaurant_id').references(() => restaurants.id, { onDelete: 'cascade' }),
  email: text('email').notNull(),
  passwordHash: text('password_hash').notNull(),
  createdAt: createdAt(),
}, t => [unique('users_restaurant_email').on(t.restaurantId, t.email).nullsNotDistinct()])

export const sessions = pgTable('sessions', {
  /** SHA-256 del token: chi legge il database non può entrare. */
  tokenHash: text('token_hash').primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
}, t => [index('sessions_user').on(t.userId)])
