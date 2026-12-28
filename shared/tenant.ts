/** Sottodomini che non possono diventare clienti. */
const RESERVED = new Set(['www', 'admin', 'api', 'app', 'mail', 'smtp', 'ftp', 'blog', 'demo', 'test', 'staging', 'status', 'cdn', 'media'])

const SLUG = /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/

export function isValidSlug(slug: string): boolean {
  return SLUG.test(slug) && !slug.includes('--') && !RESERVED.has(slug)
}

export type HostMatch = { kind: 'root' } | { kind: 'restaurant', slug: string } | { kind: 'unknown' }

/** pizzeria.chemangiamo.menu → cliente "pizzeria"; chemangiamo.menu e www → sito generale. */
export function matchHost(host: string | undefined, rootDomain: string): HostMatch {
  const name = (host ?? '').toLowerCase().replace(/:\d+$/, '').replace(/\.$/, '')
  if (name === rootDomain || name === `www.${rootDomain}`) return { kind: 'root' }
  if (name.endsWith(`.${rootDomain}`)) {
    const slug = name.slice(0, -rootDomain.length - 1)
    if (isValidSlug(slug)) return { kind: 'restaurant', slug }
  }
  return { kind: 'unknown' }
}
