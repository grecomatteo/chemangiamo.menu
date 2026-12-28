<script setup lang="ts">
import { ACCENTS, fitLine } from '~/landing/letters'

/**
 * Parole composte come il logo: ogni riga riempie la larghezza, allargando o stringendo le lettere.
 * `height` è l'altezza di una riga rispetto alla larghezza del blocco.
 * Con il mouse la lettera sotto il puntatore si allarga e le vicine le fanno posto.
 * `play`: le lettere partono sproporzionate e trovano posto, all'apertura della pagina o quando il blocco si vede.
 * `scroll`: un'onda le allarga mentre si scorre.
 */
const { lines, height = 130 / 548, play = undefined, scroll = false } = defineProps<{ lines: string[], height?: number, play?: 'load' | 'view', scroll?: boolean }>()

const wide = ref('')
const waiting = ref(false)
const wave = ref<number | null>(null)

function weight(row: number, i: number, count: number): number {
  if (wide.value) return wide.value === `${row}-${i}` ? 1.9 : 1
  if (wave.value !== null) return 1 + 1.8 * Math.exp(-(((i + 0.5) / count - wave.value) ** 2) * 14)
  return 1
}
const rows = computed(() => lines.map((line, row) =>
  fitLine(line, height, [...line].map((_, i) => weight(row, i, line.length)))))
const starts = computed(() => play && lines.map((line, row) =>
  fitLine(line, height, [...line].map((_, i) => (row + i) % 2 ? 2.6 : 0.5)).letters))

const root = useTemplateRef('root')
let observer: IntersectionObserver | undefined
let stop: (() => void) | undefined
onMounted(async () => {
  if (!root.value || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  if (play === 'view') {
    waiting.value = true
    observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return
      observer?.disconnect()
      waiting.value = false
    }, { threshold: 0.4 })
    observer.observe(root.value)
  }
  if (scroll) {
    const trigger = root.value
    stop = await onScroll({ trigger, start: 'top bottom', end: 'bottom top', onUpdate: ({ progress }) => {
      wave.value = progress * 1.6 - 0.3
    } })
  }
})
onBeforeUnmount(() => {
  observer?.disconnect()
  stop?.()
})

function onMove(event: PointerEvent) {
  if (event.pointerType === 'mouse') wide.value = (event.target as HTMLElement).dataset.at ?? wide.value
}
</script>

<template>
  <span ref="root" class="block-text" :class="{ load: play === 'load', waiting }">
    <span class="sr-only">{{ lines.join(' ') }}</span>
    <span class="rows" aria-hidden="true" @pointermove="onMove" @pointerleave="wide = ''">
      <span
        v-for="(line, row) in rows" :key="row" class="row" :class="{ accent: row > 0 && ACCENTS.test(lines[row]!), instant: wave !== null && !wide }"
        :style="{ fontSize: `${line.size.toFixed(3)}cqw`, height: `${line.height.toFixed(3)}cqw` }"
      ><span v-for="(letter, i) in line.letters" :key="i" :data-at="`${row}-${i}`" :style="{ 'fontStretch': `${letter.stretch}%`, '--from': starts ? `${starts[row]?.[i]?.stretch}%` : undefined }">{{ letter.char }}</span></span>
    </span>
  </span>
</template>

<style scoped>
.block-text { position: relative; display: block; container-type: inline-size; }
.rows { display: block; }
.row { display: flex; margin-inline: -.024em; font-family: var(--font-block); font-weight: 400; line-height: .7; letter-spacing: 0; white-space: pre; user-select: none; }
.row + .row { margin-top: .048em; }
.row.accent { margin-top: .26em; }
/* Il font lascia un po' di spazio sopra: così la lettera riempie la riga dal bordo alto alla base. */
.row span { position: relative; top: -.05em; flex: none; }
@media (prefers-reduced-motion: no-preference) {
  .row span { transition: font-stretch .7s cubic-bezier(.16, 1, .3, 1); }
  .row.instant span { transition-duration: .12s; }
  .waiting .row span { font-stretch: var(--from) !important; transition: none; }
  .load .row span { animation: settle 1s .15s cubic-bezier(.16, 1, .3, 1) backwards; }
  @keyframes settle { from { font-stretch: var(--from); } }
}
</style>
