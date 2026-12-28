import { itemSchema } from '../../../../../shared/schemas'
import { updateItem } from '../../../../services/menu'
import { cleanPhotos } from '../../../../services/photos'

export default defineAdminHandler(async ({ event, restaurant }) => {
  const change = await readInput(event, itemSchema.partial())
  await updateItem(useDb(), restaurant.id, readId(event), change)
  if (change.photoId !== undefined) await cleanPhotos(useDb(), useRuntimeConfig(event).dataDir, restaurant.id)
  return { ok: true }
})
