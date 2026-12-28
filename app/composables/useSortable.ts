import type Sortable from 'sortablejs'

/**
 * Riordino con trascinamento, dalla maniglia `[data-handle]` di ogni riga.
 * Chiama `onMove` con posizione vecchia e nuova; la lista la aggiorna chi chiama.
 */
export function useSortable(list: () => HTMLElement | null, onMove: (from: number, to: number) => void) {
  let sortable: Sortable | undefined
  onMounted(async () => {
    const { default: SortableJs } = await import('sortablejs')
    const element = list()
    if (!element) return
    sortable = SortableJs.create(element, {
      handle: '[data-handle]',
      draggable: '[data-row]',
      animation: 150,
      onEnd({ oldDraggableIndex: from, newDraggableIndex: to, item }) {
        if (from === undefined || to === undefined || from === to) return
        // Rimette la riga dov'era: a spostarla davvero ci pensa Vue.
        const others = [...element.querySelectorAll<HTMLElement>(':scope > [data-row]')].filter(row => row !== item)
        element.insertBefore(item, others[from] ?? null)
        onMove(from, to)
      },
    })
  })
  onBeforeUnmount(() => sortable?.destroy())
}

export function moved<T>(list: T[], from: number, to: number): T[] {
  const copy = [...list]
  copy.splice(to, 0, ...copy.splice(from, 1))
  return copy
}
