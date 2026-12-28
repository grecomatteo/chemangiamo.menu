/** Conta i tentativi in una finestra di tempo. In memoria: l'app gira in un solo processo. */
export class Limiter {
  private hits = new Map<string, { count: number, resetAt: number }>()

  constructor(private max: number, private windowMs: number) {}

  /** Registra un tentativo. Restituisce false se il limite è superato. */
  take(key: string, now = Date.now()): boolean {
    const hit = this.hits.get(key)
    if (hit && hit.resetAt > now) return ++hit.count <= this.max
    if (this.hits.size > 10_000) {
      for (const [old, { resetAt }] of this.hits) if (resetAt <= now) this.hits.delete(old)
    }
    this.hits.set(key, { count: 1, resetAt: now + this.windowMs })
    return true
  }

  clear(key: string): void {
    this.hits.delete(key)
  }
}
