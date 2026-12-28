import { orderSchema } from '../../../../shared/schemas'
import { orderSections } from '../../../services/menu'

export default defineAdminHandler(async ({ event, restaurant }) => {
  await orderSections(useDb(), restaurant.id, (await readInput(event, orderSchema)).ids)
  return { ok: true }
})
