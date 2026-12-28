import { savePhoto } from '../../services/photos'

const MAX_PHOTO = 20_000_000

export default defineAdminHandler(async ({ event, restaurant }) => {
  limitBody(event, MAX_PHOTO)
  const body = await readRawBody(event, false)
  if (!body?.length) throw createError({ statusCode: 422, message: 'Scegli una foto' })
  return await savePhoto(useDb(), useRuntimeConfig(event).dataDir, restaurant.id, body)
})
