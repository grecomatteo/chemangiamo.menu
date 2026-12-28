const ROOT_PAGES = ['/', '/clienti']

/** Il sito generale ha la pagina iniziale e i clienti; menu e admin esistono solo sui sottodomini dei clienti. */
export default defineNuxtRouteMiddleware((to) => {
  const site = useSite().value
  if (site === 'suspended') return abortNavigation(createError({ statusCode: 410 }))
  const allowed = site === 'root' ? ROOT_PAGES.includes(to.path) : to.path !== '/clienti'
  if (site === 'unknown' || !allowed) {
    return abortNavigation(createError({ statusCode: 404 }))
  }
})
