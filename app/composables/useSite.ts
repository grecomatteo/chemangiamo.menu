export type SiteKind = 'root' | 'restaurant' | 'suspended' | 'unknown'

/** Che sito stiamo mostrando, deciso dal server in base al sottodominio. */
export function useSite() {
  return useState<SiteKind>('site', () => useRequestEvent()?.context.tenant?.kind ?? 'unknown')
}
