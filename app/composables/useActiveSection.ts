/** La sezione che si sta leggendo, per evidenziarla nella barra. `ids` sono gli id degli elementi nella pagina. */
export function useActiveSection(ids: () => string[]) {
  const active = ref(ids()[0] ?? '')
  let observer: IntersectionObserver | undefined
  onMounted(() => {
    const visible = new Set<string>()
    observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) visible.add(target.id)
        else visible.delete(target.id)
      }
      active.value = ids().find(id => visible.has(id)) ?? active.value
    }, { rootMargin: '-64px 0px -60% 0px' })
    for (const id of ids()) {
      const element = document.getElementById(id)
      if (element) observer.observe(element)
    }
  })
  onBeforeUnmount(() => observer?.disconnect())
  return active
}
