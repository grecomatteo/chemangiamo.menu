import { loginSchema } from '../../../shared/schemas'
import { logIn } from '../../services/auth'
import { Busy, Gate, Limiter, networkOf } from '../../services/limiter'

const QUARTER = 15 * 60 * 1000
const perDevice = new Limiter(10, QUARTER)
const perAddress = new Limiter(40, QUARTER)
// Conta la stessa email su tutti i ristoranti: la password di un operatore vale ovunque.
const perEmail = new Limiter(300, 4 * QUARTER)
const gate = new Gate(2, 20)

export default defineEventHandler(async (event) => {
  const restaurant = requireRestaurant(event)
  requireSameOrigin(event)
  const { email, password } = await readInput(event, loginSchema)
  // L'ultimo indirizzo è quello scritto dal nostro proxy; i precedenti può inventarli chiunque.
  const address = networkOf(getRequestHeader(event, 'x-forwarded-for')?.split(',').at(-1)?.trim() || event.node.req.socket.remoteAddress || '')
  const account = `${restaurant.id} ${email}`
  if (!perAddress.take(address) || !perDevice.take(`${address} ${account}`) || !perEmail.take(email)) {
    throw createError({ statusCode: 429, message: 'Troppi tentativi. Riprova più tardi.' })
  }
  const token = await gate.run(() => logIn(useDb(), restaurant.id, email, password)).catch((error) => {
    throw error instanceof Busy ? createError({ statusCode: 503, message: error.message }) : error
  })
  if (!token) throw createError({ statusCode: 401, message: 'Email o password non corretti' })
  perDevice.clear(`${address} ${account}`)
  setSessionCookie(event, token)
  return { ok: true }
})
