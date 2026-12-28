/** Indirizzo del menu di un cliente, visto dal sito generale: pizzeria.chemangiamo.menu. */
export function clientUrl(site: string, origin: URL): string {
  return `${origin.protocol}//${site}.${origin.host.replace(/^www\./, '')}`
}
