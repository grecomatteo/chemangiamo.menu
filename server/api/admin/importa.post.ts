import { importSchema } from '../../../shared/schemas'
import { importMenu } from '../../services/menu'

export default defineAdminHandler(async ({ event, restaurant }) => ({
  added: await importMenu(useDb(), restaurant.id, await readInput(event, importSchema)),
}))
