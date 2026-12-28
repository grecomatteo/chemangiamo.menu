import { drizzle } from 'drizzle-orm/node-postgres'
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core'
import pg from 'pg'
import * as schema from './schema'

/** Vale sia per PostgreSQL sia per PGlite, usato nei test. */
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>

export function connect(url: string) {
  const pool = new pg.Pool({ connectionString: url, max: 10 })
  // Una connessione inattiva che cade non deve fermare il server: il pool ne apre un'altra.
  pool.on('error', error => console.error('Connessione al database persa:', error.message))
  return { db: drizzle(pool, { schema }) as Db, close: () => pool.end() }
}
