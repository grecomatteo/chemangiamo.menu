import type { PublicMenu } from '#shared/types'

/** Il menu del ristorante. Copertina e menu usano la stessa copia: aprire il menu non richiede attese. */
export async function useMenu() {
  const { data, error } = await useFetch<PublicMenu>('/api/menu', {
    key: 'menu',
    getCachedData: (key, nuxtApp) => nuxtApp.payload.data[key],
  })
  if (!data.value) throw createError({ statusCode: error.value?.statusCode ?? 500, fatal: true })
  return data.value
}
