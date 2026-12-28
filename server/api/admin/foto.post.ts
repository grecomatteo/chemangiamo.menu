import { Gate, Limiter } from '../../services/limiter'
import { cleanPhotos, savePhoto } from '../../services/photos'

const MAX_PHOTO = 20_000_000
// Le foto grandi occupano molta memoria: una alla volta, e il corpo si legge solo quando è il suo turno.
const gate = new Gate(1, 20)
const perRestaurant = new Limiter(300, 60 * 60 * 1000)

export default defineAdminHandler(async ({ event, restaurant }) => {
  limitBody(event, MAX_PHOTO)
  if (!perRestaurant.take(restaurant.id)) throw createError({ statusCode: 429, message: 'Hai caricato molte foto. Riprova tra un’ora.' })
  const { dataDir } = useRuntimeConfig(event)
  await cleanPhotos(useDb(), dataDir, restaurant.id)
  return await gate.run(async () => {
    const body = await readRawBody(event, false)
    if (!body?.length) throw createError({ statusCode: 422, message: 'Scegli una foto' })
    return savePhoto(useDb(), dataDir, restaurant.id, body)
  })
})
