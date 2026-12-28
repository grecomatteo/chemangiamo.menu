import { deleteSection } from '../../../../services/menu'
import { cleanPhotos } from '../../../../services/photos'

export default defineAdminHandler(async ({ event, restaurant }) => {
  await deleteSection(useDb(), restaurant.id, readId(event))
  await cleanPhotos(useDb(), useRuntimeConfig(event).dataDir, restaurant.id)
  return { ok: true }
})
