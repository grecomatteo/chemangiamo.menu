import { launched } from '~/landing/content'

/** Titolo, font e icone delle pagine di Che Mangiamo. */
export function useLandingHead(title: string, description: string) {
  useBrandHead()
  useHead({
    title,
    link: ['che-mangiamo', 'hanken-grotesk'].map(font => ({ rel: 'preload', as: 'font', type: 'font/woff2', href: `/fonts/${font}.woff2`, crossorigin: 'anonymous' as const })),
    meta: [{ name: 'theme-color', content: '#ffcd12' }],
  })
  useSeoMeta({ description, robots: launched ? undefined : 'noindex', ogTitle: title, ogDescription: description, ogImage: `${useRequestURL().origin}/marchio/anteprima.png`, ogImageWidth: 1200, ogImageHeight: 630, ogSiteName: 'Che Mangiamo', ogType: 'website', ogLocale: 'it_IT', twitterCard: 'summary_large_image' })
}
