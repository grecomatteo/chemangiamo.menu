import { fontFiles, themeCss } from '#shared/theme'
import type { PublicMenu } from '#shared/types'

/** Colori e font del cliente, titolo e anteprima per WhatsApp e social. */
export function useThemeHead(menu: PublicMenu, page?: string) {
  const { restaurant, theme } = menu
  const title = page ? `${page} · ${restaurant.name}` : restaurant.name
  const origin = useRequestURL().origin
  const fonts = [...new Set([theme.fonts.heading, theme.fonts.body].flatMap(font => fontFiles(font).map(({ url }) => url)))]
  useHead({
    title,
    style: [{ key: 'theme', innerHTML: themeCss(theme) }],
    link: fonts.map(href => ({ rel: 'preload', as: 'font', type: 'font/woff2', href, crossorigin: 'anonymous' as const })),
    meta: [{ name: 'theme-color', content: theme.colors.background }],
  })
  useSeoMeta({
    description: restaurant.tagline || `Il menu di ${restaurant.name}`,
    ogTitle: title,
    ogImage: restaurant.cover ? `${origin}${photoUrl(restaurant.cover, 960)}` : undefined,
    robots: menu.draft ? 'noindex' : undefined,
  })
}
