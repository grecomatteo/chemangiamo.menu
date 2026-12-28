/** L'admin nel browser e, per chi vuole, installato sul telefono con nome e icona del locale. */
export function useAdminHead(title: MaybeRefOrGetter<string>, color = '#f5f4f1') {
  useHead({
    title,
    link: [
      { rel: 'icon', type: 'image/png', sizes: '48x48', href: '/icona/48.png' },
      { rel: 'apple-touch-icon', href: '/icona/180.png' },
      { rel: 'manifest', href: '/admin/app.webmanifest' },
    ],
    meta: [{ name: 'robots', content: 'noindex' }, { name: 'theme-color', content: color }],
    // Android offre l'installazione una volta sola, a volte prima che la pagina sia pronta: la teniamo da parte.
    script: [{ key: 'install', innerHTML: 'addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.installPrompt=e})' }],
  })
  onMounted(() => {
    navigator.serviceWorker?.register('/admin-sw.js', { scope: '/admin' }).catch(() => {})
  })
}
