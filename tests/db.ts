import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { PGlite } from '@electric-sql/pglite'
import { drizzle } from 'drizzle-orm/pglite'
import { migrate } from 'drizzle-orm/pglite/migrator'
import type { Db } from '../server/db/client'
import * as schema from '../server/db/schema'

/** Database vero ma in memoria, con le stesse migrazioni della produzione, e una cartella dati temporanea. */
export async function testDb() {
  const client = await PGlite.create()
  const db = drizzle(client, { schema })
  await migrate(db, { migrationsFolder: 'server/db/migrations' })
  const dataDir = await mkdtemp(join(tmpdir(), 'menu-'))
  return {
    db: db as unknown as Db,
    dataDir,
    close: async () => {
      await client.close()
      await rm(dataDir, { recursive: true })
    },
  }
}
