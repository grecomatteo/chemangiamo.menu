/** Chiede conferma prima di lasciare una schermata con modifiche non salvate. Si mostra con <AdminUnsavedDialog>. */
export function useUnsaved(dirty: () => boolean) {
  const { data } = useAdmin()
  const asking = ref(false)
  let answer: ((leave: boolean) => void) | undefined
  function choose(leave: boolean) {
    answer?.(leave)
    answer = undefined
    asking.value = false
  }
  // Senza dati l'accesso è scaduto: non si può salvare, quindi non si chiede.
  onBeforeRouteLeave(() => !dirty() || !data.value || new Promise<boolean>((resolve) => {
    answer = resolve
    asking.value = true
  }))
  const warn = (event: BeforeUnloadEvent) => dirty() && event.preventDefault()
  onMounted(() => window.addEventListener('beforeunload', warn))
  onBeforeUnmount(() => window.removeEventListener('beforeunload', warn))
  return reactive({ asking, choose })
}
