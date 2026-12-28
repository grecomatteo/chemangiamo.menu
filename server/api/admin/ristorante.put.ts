import { restaurantSchema } from '../../../shared/schemas'
import { updateRestaurant } from '../../services/menu'
import { cleanPhotos } from '../../services/photos'

export default defineAdminHandler(async ({ event, restaurant }) => {
  await updateRestaurant(useDb(), restaurant.id, await readInput(event, restaurantSchema.partial()))
  await cleanPhotos(useDb(), useRuntimeConfig(event).dataDir, restaurant.id)
  return { ok: true }
})
