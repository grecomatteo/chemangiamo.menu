const ROOT_PAGES = ['/', '/clienti', '/template']

/** Il sito generale ha queste pagine; menu e admin esistono solo sui sottodomini dei clienti. */
export default defineNuxtRouteMiddleware((to) => {
  const site = useSite().value
  if (site === 'suspended') return abortNavigation(createError({ statusCode: 410 }))
  const allowed = site === 'root' ? ROOT_PAGES.includes(to.path) : (to.path === '/' || !ROOT_PAGES.includes(to.path))
  if (site === 'unknown' || !allowed) {
    return abortNavigation(createError({ statusCode: 404 }))
  }
})
