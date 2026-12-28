import { sectionSchema } from '../../../../../shared/schemas'
import { updateSection } from '../../../../services/menu'

export default defineAdminHandler(async ({ event, restaurant }) => {
  await updateSection(useDb(), restaurant.id, readId(event), await readInput(event, sectionSchema))
  return { ok: true }
})
