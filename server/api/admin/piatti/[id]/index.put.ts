import { itemSchema } from '../../../../../shared/schemas'
import { updateItem } from '../../../../services/menu'
import { cleanPhotos } from '../../../../services/photos'

export default defineAdminHandler(async ({ event, restaurant }) => {
  await updateItem(useDb(), restaurant.id, readId(event), await readInput(event, itemSchema))
  await cleanPhotos(useDb(), useRuntimeConfig(event).dataDir, restaurant.id)
  return { ok: true }
})
