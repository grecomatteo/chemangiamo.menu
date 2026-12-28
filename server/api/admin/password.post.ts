import { passwordSchema } from '../../../shared/schemas'
import { changePassword } from '../../services/auth'
import { Limiter } from '../../services/limiter'

const attempts = new Limiter(10, 15 * 60 * 1000)

export default defineAdminHandler(async ({ event, user }) => {
  const { current, next } = await readInput(event, passwordSchema)
  if (!attempts.take(user.id)) throw createError({ statusCode: 429, message: 'Troppi tentativi. Riprova tra 15 minuti.' })
  if (!await changePassword(useDb(), user.id, sessionToken(event), current, next)) {
    throw createError({ statusCode: 422, message: 'La password attuale non è corretta', data: { field: 'current' } })
  }
  return { ok: true }
})
