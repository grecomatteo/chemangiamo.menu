import { loadSections, restaurantProfile } from '../../services/restaurants'

/** Tutto ciò che serve alle schermate dell'admin. */
export default defineAdminHandler(async ({ restaurant, user }) => {
  const [profile, sections] = await Promise.all([
    restaurantProfile(useDb(), restaurant),
    loadSections(useDb(), restaurant.id),
  ])
  return { email: user.email, status: restaurant.status, restaurant: profile, sections }
})
