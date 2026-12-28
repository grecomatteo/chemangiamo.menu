import { orderSchema } from '../../../../../shared/schemas'
import { orderItems } from '../../../../services/menu'

export default defineAdminHandler(async ({ event, restaurant }) => {
  await orderItems(useDb(), restaurant.id, readId(event), (await readInput(event, orderSchema)).ids)
  return { ok: true }
})
