import type { ScrollTrigger } from 'gsap/ScrollTrigger'

/** Collega un'animazione allo scorrimento. GSAP si scarica solo dalle pagine che la usano. */
export async function onScroll(options: ScrollTrigger.Vars): Promise<() => void> {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
  gsap.registerPlugin(ScrollTrigger)
  const trigger = ScrollTrigger.create(options)
  return () => trigger.kill()
}
