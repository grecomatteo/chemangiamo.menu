/** Il sito generale ha solo la pagina iniziale; menu e admin esistono solo sui sottodomini dei clienti. */
export default defineNuxtRouteMiddleware((to) => {
  const site = useSite().value
  if (site === 'suspended') return abortNavigation(createError({ statusCode: 410, fatal: true }))
  if (site === 'unknown' || (site === 'root' && to.path !== '/')) {
    return abortNavigation(createError({ statusCode: 404, fatal: true }))
  }
})
