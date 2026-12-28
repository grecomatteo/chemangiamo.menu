import { logOut } from '../../services/auth'

export default defineEventHandler(async (event) => {
  requireRestaurant(event)
  requireSameOrigin(event)
  const token = sessionToken(event)
  if (token) await logOut(useDb(), token)
  clearSessionCookie(event)
  return { ok: true }
})
