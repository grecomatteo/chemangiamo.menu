const MAX_KEYS = 50_000

/** Conta i tentativi in una finestra di tempo. In memoria: l'app gira in un solo processo. */
export class Limiter {
  private hits = new Map<string, { count: number, resetAt: number }>()

  constructor(private max: number, private windowMs: number) {}

  /** Registra un tentativo. Restituisce false se il limite è superato. */
  take(key: string, now = Date.now()): boolean {
    const hit = this.hits.get(key)
    if (hit && hit.resetAt > now) return ++hit.count <= this.max
    this.hits.delete(key)
    // La finestra è uguale per tutti, quindi le chiavi più vecchie sono sempre in testa.
    for (const [old, { resetAt }] of this.hits) {
      if (resetAt > now && this.hits.size < MAX_KEYS) break
      this.hits.delete(old)
    }
    this.hits.set(key, { count: 1, resetAt: now + this.windowMs })
    return true
  }

  clear(key: string): void {
    this.hits.delete(key)
  }
}

/** Prove della password attuale da dentro l'admin, contate insieme per cambio email e cambio password. */
export const passwordChecks = new Limiter(10, 15 * 60 * 1000)

export class Busy extends Error {}

/** Lascia lavorare poche operazioni pesanti insieme, così un picco non blocca il sito degli altri ristoranti. */
export class Gate {
  private running = 0
  private waiting: (() => void)[] = []

  constructor(private maxRunning: number, private maxWaiting: number) {}

  async run<T>(work: () => Promise<T>): Promise<T> {
    if (this.running < this.maxRunning) this.running++
    else if (this.waiting.length >= this.maxWaiting) throw new Busy('Troppe richieste insieme. Riprova tra poco.')
    // Chi finisce cede il posto direttamente a chi aspetta.
    else await new Promise<void>(resolve => this.waiting.push(resolve))
    try {
      return await work()
    }
    finally {
      const next = this.waiting.shift()
      if (next) next()
      else this.running--
    }
  }
}

/** Una connessione IPv6 ha miliardi di indirizzi: conta il suo gruppo /64, non il singolo. */
export function networkOf(address: string): string {
  const v4 = /^(?:::ffff:)?(\d+\.\d+\.\d+\.\d+)$/i.exec(address)
  if (v4) return v4[1]!
  if (!address.includes(':')) return address
  const [head = '', tail] = address.toLowerCase().split('::')
  const start = head ? head.split(':') : []
  const end = tail ? tail.split(':') : []
  const middle = tail === undefined ? [] : Array<string>(Math.max(0, 8 - start.length - end.length)).fill('0')
  return [...start, ...middle, ...end].slice(0, 4).map(group => group.replace(/^0+(?=.)/, '')).join(':')
}
