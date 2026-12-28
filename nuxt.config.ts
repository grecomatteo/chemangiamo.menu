export default defineNuxtConfig({
  modules: ['@nuxt/eslint'],
  devtools: { enabled: false },
  // Senza questo, al primo avvio Nuxt fa una domanda nel terminale e resta fermo.
  telemetry: false,
  app: {
    head: {
      htmlAttrs: { lang: 'it' },
      meta: [{ name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' }],
    },
  },
  css: ['~/assets/reset.css'],
  // Ogni valore si cambia con una variabile d'ambiente: NUXT_ROOT_DOMAIN, NUXT_DATABASE_URL, NUXT_DATA_DIR.
  runtimeConfig: {
    rootDomain: 'localhost',
    databaseUrl: 'postgres://postgres:postgres@127.0.0.1:5433/postgres',
    dataDir: '.dati',
  },
  routeRules: {
    '/**': {
      headers: {
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
        'Content-Security-Policy': 'frame-ancestors \'self\'; base-uri \'self\'; object-src \'none\'; form-action \'self\'',
      },
    },
    // Prezzi e piatti si chiedono sempre al server, anche riaprendo una scheda vecchia.
    '/': { headers: { 'Cache-Control': 'no-store' } },
    '/menu': { headers: { 'Cache-Control': 'no-store' } },
    '/admin/**': { headers: { 'Cache-Control': 'no-store' } },
    '/admin-sw.js': { headers: { 'Cache-Control': 'no-cache' } },
    '/landing/**': { headers: { 'Cache-Control': 'public, max-age=604800' } },
    '/fonts/**': { headers: { 'Cache-Control': 'public, max-age=2592000' } },
  },
  // Il server legge i font per scrivere il nome dei locali nell'anteprima dei link.
  nitro: { serverAssets: [{ baseName: 'font', dir: '../public/fonts' }] },
  compatibilityDate: '2026-12-01',
  vite: { server: { allowedHosts: ['.localhost'] } },
  typescript: { strict: true },
})
