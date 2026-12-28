import type { H3Event } from 'h3'
import type { ZodType, z } from 'zod'
import type { Restaurant } from '../services/restaurants'
import type { SessionUser } from '../services/auth'
import { findSession } from '../services/auth'
import { Conflict, LimitReached, NotFound } from '../services/menu'
import { Busy } from '../services/limiter'
import { InvalidPhoto } from '../services/photos'

const MAX_JSON = 100_000

// Con __Host- il browser rifiuta un cookie impostato da un altro sottodominio.
const cookieName = () => import.meta.dev ? 'sessione' : '__Host-sessione'

/** Il cookie dura a lungo: la vera scadenza, 30 giorni senza usare l'admin, è nel database. */
export function setSessionCookie(event: H3Event, token: string): void {
  setCookie(event, cookieName(), token, {
    httpOnly: true, secure: !import.meta.dev, sameSite: 'lax', path: '/', maxAge: 400 * 24 * 60 * 60,
  })
}

export function clearSessionCookie(event: H3Event): void {
  deleteCookie(event, cookieName(), { httpOnly: true, secure: !import.meta.dev, sameSite: 'lax', path: '/' })
}

export function sessionToken(event: H3Event): string {
  return getCookie(event, cookieName()) ?? ''
}

/** Le modifiche si accettano solo dalle pagine di questo stesso sottodominio. */
export function requireSameOrigin(event: H3Event): void {
  if (event.method === 'GET' || event.method === 'HEAD') return
  const origin = getRequestHeader(event, 'origin')
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== getRequestHeader(event, 'host')) {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
  }
}

/** Rifiuta i corpi troppo grandi prima di leggerli. */
export function limitBody(event: H3Event, max: number): void {
  const length = Number(getRequestHeader(event, 'content-length'))
  if (getRequestHeader(event, 'transfer-encoding') || !Number.isInteger(length)) throw createError({ statusCode: 411 })
  if (length > max) throw createError({ statusCode: 413, message: 'File troppo grande' })
}

export async function readInput<T extends ZodType>(event: H3Event, schema: T): Promise<z.output<T>> {
  limitBody(event, MAX_JSON)
  const result = schema.safeParse(await readBody(event))
  if (result.success) return result.data
  const issue = result.error.issues[0]
  throw createError({ statusCode: 422, message: issue?.message ?? 'Dati non validi', data: { field: issue?.path.join('.') } })
}

export function readId(event: H3Event): string {
  const id = getRouterParam(event, 'id') ?? ''
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)) throw createError({ statusCode: 404, message: 'Non trovato' })
  return id
}

interface AdminContext { event: H3Event, restaurant: Restaurant, user: SessionUser }

/**
 * L'unico modo di scrivere un'API dell'admin: controlla ristorante, provenienza e sessione
 * prima di eseguire il codice. Il ristorante arriva dal sottodominio, mai dalla richiesta.
 */
export function defineAdminHandler<T>(handler: (context: AdminContext) => Promise<T>) {
  return defineEventHandler(async (event) => {
    const restaurant = requireRestaurant(event)
    requireSameOrigin(event)
    setResponseHeader(event, 'Cache-Control', 'no-store')
    const token = sessionToken(event)
    const user = token ? await findSession(useDb(), restaurant.id, token) : null
    if (!user) throw createError({ statusCode: 401, message: 'Accedi di nuovo' })
    try {
      return await handler({ event, restaurant, user })
    }
    catch (error) {
      if (error instanceof NotFound) throw createError({ statusCode: 404, message: error.message })
      if (error instanceof Conflict) throw createError({ statusCode: 409, message: error.message })
      if (error instanceof LimitReached || error instanceof InvalidPhoto) throw createError({ statusCode: 422, message: error.message })
      if (error instanceof Busy) throw createError({ statusCode: 503, message: error.message })
      throw error
    }
  })
}
