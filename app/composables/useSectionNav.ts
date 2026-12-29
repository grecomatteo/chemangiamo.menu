/**
 * Barra delle sezioni di un menu che scorre con la pagina: dice quale si sta leggendo, la tiene in vista e ci porta.
 * `ids` sono gli id delle sezioni nella pagina, `top` lo spazio coperto dalla barra.
 */
export function useSectionNav(bar: Readonly<Ref<HTMLElement | null>>, ids: () => string[], top: () => number) {
  const active = ref(ids()[0])

  // Si evidenzia l'ultima sezione passata sotto la barra. Dopo un tocco la scelta resta ferma
  // finché lo scorrimento non finisce, così i pulsanti non lampeggiano.
  let jumpTimer: ReturnType<typeof setTimeout> | undefined
  let frame = 0
  function endJump() {
    jumpTimer = undefined
  }
  function updateActive() {
    frame = 0
    const page = document.documentElement
    const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= page.scrollHeight - 2
    const all = ids()
    const passed = all.filter(id => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= top() + 40)
    active.value = (atEnd ? all : passed).at(-1) ?? all[0]
  }
  function onScroll() {
    if (jumpTimer) {
      clearTimeout(jumpTimer)
      jumpTimer = setTimeout(endJump, 120)
    }
    else if (!frame) {
      frame = requestAnimationFrame(updateActive)
    }
  }
  /** Porta a una sezione, o a un piatto: in quel caso la sezione evidenziata segue lo scorrimento. */
  function goTo(id: string) {
    clearTimeout(jumpTimer)
    jumpTimer = undefined
    if (ids().includes(id)) {
      active.value = id
      jumpTimer = setTimeout(endJump, 400)
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
  }
  watch(active, async () => {
    await nextTick()
    const link = bar.value?.querySelector<HTMLElement>('[aria-current]')
    if (bar.value && link) bar.value.scrollTo({ left: link.offsetLeft - (bar.value.clientWidth - link.offsetWidth) / 2, behavior: 'smooth' })
  })

  onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
  onBeforeUnmount(() => {
    window.removeEventListener('scroll', onScroll)
    clearTimeout(jumpTimer)
    cancelAnimationFrame(frame)
  })
  return { active, goTo, updateActive }
}
