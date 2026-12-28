import { sql } from 'drizzle-orm'

/** Per il controllo di salute di Docker. */
export default defineEventHandler(async () => {
  await useDb().execute(sql`select 1`)
  return { ok: true }
})
