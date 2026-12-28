<script setup lang="ts">
import { fitLine } from '~/landing/letters'

/**
 * Parole composte come il logo: ogni riga riempie la larghezza, allargando o stringendo le lettere.
 * `height` è l'altezza di una riga rispetto alla larghezza del blocco.
 * Passando sopra una lettera questa si allarga e le vicine le fanno posto.
 */
const { lines, height = 130 / 548, play = false } = defineProps<{ lines: string[], height?: number, play?: boolean }>()

const wide = ref<string | null>(null)
const squeezed = ref(false)

const rows = computed(() => lines.map((line, row) => {
  const weights = [...line].map((_, i) => {
    if (squeezed.value) return (row + i) % 2 ? 2.1 : 0.6
    return wide.value === `${row}-${i}` ? 1.7 : 1
  })
  return { ...fitLine(line, height, weights), row }
}))

// Le lettere partono sproporzionate e trovano posto la prima volta che si vedono.
const root = useTemplateRef('root')
let observer: IntersectionObserver | undefined
onMounted(() => {
  if (!play || !root.value || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  squeezed.value = true
  observer = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) return
    observer?.disconnect()
    requestAnimationFrame(() => requestAnimationFrame(() => {
      squeezed.value = false
    }))
  }, { threshold: 0.35 })
  observer.observe(root.value)
})
onBeforeUnmount(() => observer?.disconnect())

function onMove(event: PointerEvent) {
  if (event.pointerType !== 'mouse') return
  wide.value = (event.target as HTMLElement).dataset.at ?? wide.value
}
</script>

<template>
  <span ref="root" class="block-text">
    <span class="sr-only">{{ lines.join(' ') }}</span>
    <span class="rows" aria-hidden="true" @pointermove="onMove" @pointerleave="wide = null">
      <span v-for="{ size, letters, row } in rows" :key="row" class="row" :style="{ fontSize: `${size}cqw`, height: `${height * 100}cqw` }">
        <span v-for="(letter, i) in letters" :key="i" :data-at="`${row}-${i}`" :style="{ fontStretch: `${letter.stretch}%`, transitionDelay: squeezed ? '0s' : undefined }">{{ letter.char }}</span>
      </span>
    </span>
  </span>
</template>

<style scoped>
.block-text { position: relative; display: block; container-type: inline-size; }
.rows { display: grid; gap: calc(v-bind(height) * 6.9cqw); }
.row { display: flex; justify-content: space-between; align-items: flex-end; font-family: var(--font-block); font-weight: 400; letter-spacing: 0; line-height: 1; white-space: pre; user-select: none; }
.row span { display: block; height: 100%; }
@media (prefers-reduced-motion: no-preference) {
  .row span { transition: font-stretch .7s cubic-bezier(.16, 1, .3, 1); }
}
</style>
