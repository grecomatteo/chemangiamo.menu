/**
 * Nei menu "indietro" chiude un pannello aperto (MenuSheet) e l'indirizzo resta lo stesso.
 * Senza questo il router tornerebbe alla sezione scritta nell'indirizzo, perdendo il punto in cui si era.
 */
export default defineNuxtPlugin(() => {
  const { options } = useRouter()
  // Nuxt imposta il suo comportamento con la prima pagina: il nostro va messo dopo.
  onNuxtReady(() => {
    const original = options.scrollBehavior
    options.scrollBehavior = (to, from, saved) =>
      to.path === '/menu' && to.fullPath === from.fullPath ? false : original?.(to, from, saved)
  })
})
