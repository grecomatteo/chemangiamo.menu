/** Icone di Che Mangiamo, per le pagine nostre: landing e admin. I menu dei clienti non le usano. */
export function useBrandHead() {
  useHead({
    link: [
      { rel: 'icon', type: 'image/png', sizes: '48x48', href: '/marchio/icona-browser-48.png' },
      { rel: 'icon', type: 'image/svg+xml', href: '/marchio/icona-browser.svg' },
      { rel: 'apple-touch-icon', href: '/marchio/icona-app-180.png' },
    ],
  })
}
