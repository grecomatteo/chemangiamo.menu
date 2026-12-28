/** Per i motori di ricerca: l'indirizzo ufficiale della pagina e, se servono, i dati strutturati. Solo dal server. */
export function useSearchData(data?: (origin: string) => object) {
  if (!import.meta.server) return
  const { origin, pathname } = useRequestURL()
  useHead({
    link: [{ rel: 'canonical', href: `${origin}${pathname}` }],
    // "<" scritto così non può chiudere lo script, nemmeno se è nel nome di un piatto.
    script: data ? [{ type: 'application/ld+json', innerHTML: JSON.stringify(data(origin)).replaceAll('<', '\\u003c') }] : [],
  })
}
