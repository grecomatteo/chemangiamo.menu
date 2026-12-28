import type { FetchError } from 'ofetch'
import type { AdminSection, PublicMenu } from '#shared/types'

export interface AdminData {
  email: string
  status: string
  restaurant: PublicMenu['restaurant']
  sections: AdminSection[]
}

/** I dati dell'admin, caricati una volta e aggiornati dopo ogni modifica. */
export function useAdmin() {
  const data = useState<AdminData | null>('admin', () => null)
  const request = useRequestFetch()

  async function load() {
    data.value = await request<AdminData>('/api/admin/menu')
  }

  /** Invia una modifica e ricarica i dati. Se la sessione è scaduta porta al login. */
  async function send<T = unknown>(url: string, method: 'POST' | 'PUT' | 'DELETE', body?: object): Promise<T> {
    try {
      // Un corpo anche vuoto fa sempre inviare la lunghezza, che il server richiede.
      const result = await $fetch<T>(url, { method, body: body ?? {} }) as T
      if (!url.endsWith('/foto')) await load()
      return result
    }
    catch (error) {
      if ((error as FetchError).statusCode === 401) {
        data.value = null
        await navigateTo('/admin/accesso')
      }
      throw error
    }
  }

  return { data, load, send }
}

export function errorText(error: unknown): string {
  const { statusCode, data } = error as FetchError<{ message?: string }>
  if (!statusCode) return 'Connessione assente. Riprova.'
  return (statusCode < 500 || statusCode === 503) && data?.message ? data.message : 'Qualcosa non ha funzionato. Riprova.'
}
