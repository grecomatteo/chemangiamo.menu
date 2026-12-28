export default defineNuxtRouteMiddleware(async () => {
  const { data, load } = useAdmin()
  if (data.value) return
  try {
    await load()
  }
  catch (error) {
    if ((error as { statusCode?: number }).statusCode === 401) return navigateTo('/admin/accesso')
    throw error
  }
})
