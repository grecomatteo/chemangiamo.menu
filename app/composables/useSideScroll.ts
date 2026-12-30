/**
 * Schermate che scorrono di lato, una alla volta: dice quale si sta guardando e porta alle altre.
 * `slides` è il selettore delle schermate dentro lo scorrimento. Se l'indirizzo ha un #, si parte da lì.
 */
export function useSideScroll(scroller: Readonly<Ref<HTMLElement | null>>, slides: string, find: (id: string) => number) {
  const current = ref(0)
  let frame = 0
  const all = () => scroller.value?.querySelectorAll<HTMLElement>(slides) ?? []

  function readPlace() {
    frame = 0
    const [first, second] = all()
    if (!first || !second) return
    const place = Math.round(scroller.value!.scrollLeft / (second.offsetLeft - first.offsetLeft))
    current.value = Math.min(all().length - 1, Math.max(0, place))
  }
  function onScroll() {
    frame ||= requestAnimationFrame(readPlace)
  }
  function show(index: number, instant = false) {
    const slide = all()[index]
    if (!slide) return
    // Da lontano si arriva subito: far passare trenta schermate davanti agli occhi stanca.
    const jump = instant || Math.abs(index - current.value) > 3 || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    scroller.value!.scrollTo({ left: slide.offsetLeft - (scroller.value!.clientWidth - slide.offsetWidth) / 2, behavior: jump ? 'instant' : 'smooth' })
  }

  const route = useRoute()
  onMounted(() => {
    if (route.hash) show(find(route.hash.slice(1)), true)
    // Chi scorre prima che la pagina sia pronta è già su un'altra schermata.
    readPlace()
  })
  onBeforeUnmount(() => cancelAnimationFrame(frame))
  return { current, show, onScroll }
}

/** Tiene in vista la voce attiva di una barra che scorre di lato. */
export function useActiveInView(bar: Readonly<Ref<HTMLElement | null>>, active: () => unknown) {
  watch(active, async () => {
    await nextTick()
    const item = bar.value?.querySelector<HTMLElement>('[aria-current]')
    if (item) bar.value!.scrollTo({ left: item.offsetLeft - (bar.value!.clientWidth - item.offsetWidth) / 2, behavior: 'smooth' })
  })
}
