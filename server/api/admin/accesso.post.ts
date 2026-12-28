import { loginSchema } from '../../../shared/schemas'
import { logIn } from '../../services/auth'
import { Limiter } from '../../services/limiter'

const QUARTER = 15 * 60 * 1000
const perDevice = new Limiter(10, QUARTER)
const perAddress = new Limiter(40, QUARTER)
const perAccount = new Limiter(100, 4 * QUARTER)

export default defineEventHandler(async (event) => {
  const restaurant = requireRestaurant(event)
  requireSameOrigin(event)
  const { email, password } = await readInput(event, loginSchema)
  // L'ultimo indirizzo è quello scritto dal nostro proxy; i precedenti può inventarli chiunque.
  const address = getRequestHeader(event, 'x-forwarded-for')?.split(',').at(-1)?.trim() || event.node.req.socket.remoteAddress || ''
  const account = `${restaurant.id} ${email}`
  if (!perAddress.take(address) || !perDevice.take(`${address} ${account}`) || !perAccount.take(account)) {
    throw createError({ statusCode: 429, message: 'Troppi tentativi. Riprova tra 15 minuti.' })
  }
  const token = await logIn(useDb(), restaurant.id, email, password)
  if (!token) throw createError({ statusCode: 401, message: 'Email o password non corretti' })
  perDevice.clear(`${address} ${account}`)
  setSessionCookie(event, token)
  return { ok: true }
})
