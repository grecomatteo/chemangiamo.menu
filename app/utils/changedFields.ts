/** Solo i campi cambiati: salvando non si riscrive ciò che un collega ha modificato da un altro telefono. */
export function changedFields<T extends object>(before: T, after: T): Partial<T> {
  return Object.fromEntries(Object.entries(after)
    .filter(([key, value]) => JSON.stringify(value) !== JSON.stringify(before[key as keyof T]))) as Partial<T>
}
