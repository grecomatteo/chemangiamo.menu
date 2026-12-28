import { itemSchema } from '../../../../../shared/schemas'
import { setSoldOut } from '../../../../services/menu'

const schema = itemSchema.pick({ soldOut: true })

export default defineAdminHandler(async ({ event, restaurant }) => {
  await setSoldOut(useDb(), restaurant.id, readId(event), (await readInput(event, schema)).soldOut)
  return { ok: true }
})
