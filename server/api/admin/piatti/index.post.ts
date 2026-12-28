import { itemSchema } from '../../../../shared/schemas'
import { createItem } from '../../../services/menu'

export default defineAdminHandler(async ({ event, restaurant }) => ({
  id: await createItem(useDb(), restaurant.id, await readInput(event, itemSchema)),
}))
