/** Indirizzo del menu di un cliente, visto dal sito generale: pizzeria.chemangiamo.menu. */
export function clientUrl(site: string, origin: URL): string {
  return `${origin.protocol}//${site}.${origin.host.replace(/^www\./, '')}`
}

/** Indirizzo della landing, visto dal menu di un cliente: chemangiamo.menu. */
export function landingUrl(client: URL): string {
  return `${client.protocol}//${client.host.replace(/^[^.]+\./, '')}/`
}
