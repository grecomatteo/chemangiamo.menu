import { itemSchema } from '../../../../../shared/schemas'
import { patchItem } from '../../../../services/menu'

const schema = itemSchema.pick({ photoId: true })

export default defineAdminHandler(async ({ event, restaurant }) => {
  await patchItem(useDb(), restaurant.id, readId(event), await readInput(event, schema))
  return { ok: true }
})
