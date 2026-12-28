import { emailSchema } from '../../../shared/schemas'
import { changeEmail } from '../../services/auth'
import { passwordChecks } from '../../services/limiter'

export default defineAdminHandler(async ({ event, user }) => {
  const { password, email } = await readInput(event, emailSchema)
  if (!passwordChecks.take(user.id)) throw createError({ statusCode: 429, message: 'Troppi tentativi. Riprova tra 15 minuti.' })
  const result = await changeEmail(useDb(), user.id, sessionToken(event), password, email)
  if (result === 'wrong-password') throw createError({ statusCode: 422, message: 'La password non è corretta', data: { field: 'password' } })
  if (result === 'taken') throw createError({ statusCode: 422, message: 'Questa email è già usata in questo locale', data: { field: 'email' } })
  return { ok: true }
})
