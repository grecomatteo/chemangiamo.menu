import { createHash, randomBytes } from 'node:crypto'
import { and, eq, gt, isNull, lt, ne, or } from 'drizzle-orm'
import type { Db } from '../db/client'
import { sessions, users } from '../db/schema'
import { hashPassword, verifyPassword } from './passwords'

const DAY = 24 * 60 * 60 * 1000
const SESSION_DAYS = 30
const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')
const expiry = () => new Date(Date.now() + SESSION_DAYS * DAY)

export interface SessionUser { id: string, email: string }

/** Chi può entrare qui: gli utenti di questo ristorante e i nostri operatori. */
const allowedIn = (restaurantId: string) => or(eq(users.restaurantId, restaurantId), isNull(users.restaurantId))

let decoy: Promise<string> | undefined

/** Restituisce il token da mettere nel cookie, o null se email o password non vanno bene per questo ristorante. */
export async function logIn(db: Db, restaurantId: string, email: string, password: string): Promise<string | null> {
  // Due righe solo se la stessa email è sia operatore sia utente del ristorante.
  const candidates = await db.select().from(users).where(and(allowedIn(restaurantId), eq(users.email, email)))
  // Stesso tempo di risposta anche se l'email non esiste, per non rivelare quali sono registrate.
  if (!candidates.length) await verifyPassword(password, await (decoy ??= hashPassword(randomBytes(16).toString('hex'))))
  let user: typeof candidates[number] | undefined
  for (const candidate of candidates) {
    if (await verifyPassword(password, candidate.passwordHash)) user ??= candidate
  }
  if (!user) return null
  await db.delete(sessions).where(lt(sessions.expiresAt, new Date()))
  const token = randomBytes(32).toString('base64url')
  await db.insert(sessions).values({ tokenHash: hashToken(token), userId: user.id, expiresAt: expiry() })
  return token
}

/** L'utente della sessione, solo se può entrare nel ristorante di questo sottodominio. */
export async function findSession(db: Db, restaurantId: string, token: string): Promise<SessionUser | null> {
  const tokenHash = hashToken(token)
  const [row] = await db.select({ id: users.id, email: users.email, expiresAt: sessions.expiresAt })
    .from(sessions).innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.tokenHash, tokenHash), allowedIn(restaurantId), gt(sessions.expiresAt, new Date())))
  if (!row) return null
  // Chi usa l'admin ogni tanto resta collegato: la scadenza si sposta in avanti a metà strada.
  if (row.expiresAt.getTime() - Date.now() < SESSION_DAYS * DAY / 2) {
    await db.update(sessions).set({ expiresAt: expiry() }).where(eq(sessions.tokenHash, tokenHash))
  }
  return { id: row.id, email: row.email }
}

export async function logOut(db: Db, token: string): Promise<void> {
  await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(token)))
}

/** Cambia l'email con cui si entra ed esce da tutti gli altri dispositivi. */
export async function changeEmail(db: Db, userId: string, token: string, password: string, email: string): Promise<'ok' | 'wrong-password' | 'taken'> {
  const [user] = await db.select().from(users).where(eq(users.id, userId))
  if (!user || !await verifyPassword(password, user.passwordHash)) return 'wrong-password'
  const sameSite = user.restaurantId === null ? isNull(users.restaurantId) : eq(users.restaurantId, user.restaurantId)
  const [other] = await db.select({ id: users.id }).from(users).where(and(sameSite, eq(users.email, email), ne(users.id, userId)))
  if (other) return 'taken'
  await db.transaction(async (tx) => {
    await tx.update(users).set({ email }).where(eq(users.id, userId))
    await tx.delete(sessions).where(and(eq(sessions.userId, userId), ne(sessions.tokenHash, hashToken(token))))
  })
  return 'ok'
}

/** Cambia la password ed esce da tutti gli altri dispositivi. */
export async function changePassword(db: Db, userId: string, token: string, current: string, next: string): Promise<boolean> {
  const [user] = await db.select().from(users).where(eq(users.id, userId))
  if (!user || !await verifyPassword(current, user.passwordHash)) return false
  const passwordHash = await hashPassword(next)
  await db.transaction(async (tx) => {
    await tx.update(users).set({ passwordHash }).where(eq(users.id, userId))
    await tx.delete(sessions).where(and(eq(sessions.userId, userId), ne(sessions.tokenHash, hashToken(token))))
  })
  return true
}
