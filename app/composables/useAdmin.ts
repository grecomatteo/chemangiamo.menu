import type { FetchError } from 'ofetch'
import type { AdminSection, PublicMenu } from '#shared/types'

export interface AdminData {
  email: string
  status: string
  restaurant: PublicMenu['restaurant']
  sections: AdminSection[]
}

const TIMEOUT = 15_000
// Solo nel browser: modifiche in corso e ultima lettura chiesta. Una risposta partita prima di una modifica è già vecchia.
let sending = 0
let latest = 0

/** I dati dell'admin, caricati una volta e aggiornati dopo ogni modifica. */
export function useAdmin() {
  const data = useState<AdminData | null>('admin', () => null)
  /** Il server non risponde: ciò che si vede può essere vecchio. */
  const unreachable = useState('admin-unreachable', () => false)
  const request = useRequestFetch()

  async function load() {
    const mine = ++latest
    try {
      const fresh = await request<AdminData>('/api/admin/menu', { timeout: TIMEOUT })
      unreachable.value = false
      if (import.meta.server || !data.value || (mine === latest && !sending)) data.value = fresh
    }
    catch (error) {
      if (!(error as FetchError).statusCode) unreachable.value = true
      throw error
    }
  }

  /** Rilegge i dati senza disturbare: se l'accesso è scaduto porta al login. */
  async function refresh() {
    await load().catch(async (error: FetchError) => {
      if (error.statusCode !== 401) return
      data.value = null
      await navigateTo('/admin/accesso')
    })
  }

  /**
   * Invia una modifica e rilegge i dati. Va a buon fine solo se il server ha confermato.
   * Se la sessione è scaduta porta al login.
   */
  async function send<T = unknown>(url: string, method: 'POST' | 'PUT' | 'DELETE', body?: object): Promise<T> {
    let expired = false
    sending++
    latest++
    try {
      // Un corpo anche vuoto fa sempre inviare la lunghezza, che il server richiede.
      return await $fetch<T>(url, { method, body: body ?? {}, timeout: TIMEOUT }) as T
    }
    catch (error) {
      if ((error as FetchError).statusCode === 401) {
        expired = true
        data.value = null
        await navigateTo('/admin/accesso')
      }
      if (!(error as FetchError).statusCode) unreachable.value = true
      throw error
    }
    finally {
      sending--
      // Anche dopo un errore: si torna a mostrare ciò che è davvero salvato.
      if (!sending && !expired) await load().catch(() => {})
    }
  }

  return { data, unreachable, load, refresh, send }
}

/** `offline` è la frase da usare quando il server non ha risposto. */
export function errorText(error: unknown, offline = navigator.onLine
  ? 'La rete non ha risposto: la modifica potrebbe non essere salvata. Riprova.'
  : 'Non salvato: sei senza rete.'): string {
  const { statusCode, data } = error as FetchError<{ message?: string }>
  if (!statusCode) return offline
  return (statusCode < 500 || statusCode === 503) && data?.message ? data.message : 'Qualcosa non ha funzionato. Riprova.'
}
