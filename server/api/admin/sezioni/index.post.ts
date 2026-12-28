import { sectionSchema } from '../../../../shared/schemas'
import { createSection } from '../../../services/menu'

export default defineAdminHandler(async ({ event, restaurant }) => ({
  id: await createSection(useDb(), restaurant.id, await readInput(event, sectionSchema)),
}))
