/** Solo i campi cambiati: salvando non si riscrive ciò che un collega ha modificato da un altro telefono. */
export function changedFields<T extends object>(before: T, after: T): Partial<T> {
  return Object.fromEntries(Object.entries(after)
    .filter(([key, value]) => comparable(value) !== comparable(before[key as keyof T]))) as Partial<T>
}

/** Il database può restituire le chiavi in un altro ordine: `{ cents, label }` e `{ label, cents }` sono lo stesso prezzo. */
const comparable = (value: unknown) => JSON.stringify(value, (_, part) =>
  part && typeof part === 'object' && !Array.isArray(part) ? Object.fromEntries(Object.entries(part).sort(([a], [b]) => a.localeCompare(b))) : part)
