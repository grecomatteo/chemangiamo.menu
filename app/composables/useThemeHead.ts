import { fontFiles, themeCss } from '#shared/theme'
import type { PublicMenu } from '#shared/types'

/** Colori, font e icona del cliente, titolo e anteprima per WhatsApp e social. */
export function useThemeHead(menu: PublicMenu, page?: string) {
  const { restaurant, theme } = menu
  const title = page ? `${page} · ${restaurant.name}` : restaurant.name
  const description = restaurant.tagline || `Il menu di ${restaurant.name}`
  // Chi cerca un locale scrive il nome e "menu": titolo e descrizione per Google li hanno entrambi.
  const searchTitle = page ? title : `${restaurant.name} · Menu`
  const searchDescription = [`Il menu di ${restaurant.name}, con piatti e prezzi`, restaurant.address, restaurant.tagline.replace(/\.$/, '')].filter(Boolean).join('. ') + '.'
  const image = restaurant.cover ?? restaurant.logo
  const origin = useRequestURL().origin
  const fonts = [...new Set([theme.fonts.heading, theme.fonts.body].flatMap(font => fontFiles(font).map(({ url }) => url)))]
  useHead({
    title: searchTitle,
    style: [{ key: 'theme', innerHTML: themeCss(theme) }],
    link: [
      { rel: 'icon', type: 'image/png', sizes: '48x48', href: '/icona/48.png' },
      { rel: 'apple-touch-icon', href: '/icona/180.png' },
      ...fonts.map(href => ({ rel: 'preload' as const, as: 'font' as const, type: 'font/woff2', href, crossorigin: 'anonymous' as const })),
    ],
    meta: [{ name: 'theme-color', content: theme.colors.background }],
  })
  useSeoMeta({
    description: searchDescription,
    ogTitle: title,
    ogDescription: description,
    ogSiteName: restaurant.name,
    ogType: 'website',
    ogLocale: 'it_IT',
    // Il numero in fondo cambia con la foto: chi l'ha già vista scarica quella nuova.
    ogImage: image ? `${origin}/anteprima.jpg?v=${image.id}` : undefined,
    ogImageWidth: image ? 1200 : undefined,
    ogImageHeight: image ? 630 : undefined,
    twitterCard: image ? 'summary_large_image' : 'summary',
    robots: menu.draft ? 'noindex' : undefined,
  })
}
