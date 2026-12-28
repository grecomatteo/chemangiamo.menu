import { publicMenu } from '../services/restaurants'

export default defineEventHandler((event) => {
  setResponseHeader(event, 'Cache-Control', 'no-cache')
  return publicMenu(useDb(), requireRestaurant(event))
})
