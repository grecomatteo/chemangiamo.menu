import type { Db } from '../db/client'
import { connect } from '../db/client'

let db: Db | undefined

export function useDb(): Db {
  return db ??= connect(useRuntimeConfig().databaseUrl).db
}
