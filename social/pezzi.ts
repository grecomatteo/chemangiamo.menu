/** I pezzi con cui si compongono post e video: titoli come il logo, telefono, colori, movimento. */
import { ACCENTS, blockHeight, fitLine } from '../app/landing/letters'

export const YELLOW = '#ffcd12'
export const INK = '#15120e'
export const WHITE = '#ffffff'

export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value))
/** Avanzamento da 0 a 1 tra due istanti, con la frenata morbida del marchio. */
export const ease = (time: number, start: number, length: number) => 1 - (1 - clamp((time - start) / length)) ** 4
/** Come sopra, ma parte e arriva piano: per ciò che si sposta e resta in scena. */
export const glide = (time: number, start: number, length: number) => {
  const x = clamp((time - start) / length)
  return x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2
}
export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount

interface BlockOptions {
  x?: number, y?: number, color?: string
  /** Altezza massima: se il titolo non ci sta, il blocco si stringe. */
  room?: number
  /** Secondi dall'entrata: le lettere partono sproporzionate e trovano posto. Senza, è fermo. */
  time?: number
  /** Righe che entrano già a posto, perché c'erano anche nella scena prima. */
  still?: number[]
}

/** Un titolo a righe piene, largo `width` pixel. Restituisce anche quanto è alto. */
export function block(lines: string[], width: number, { x = 90, y = 0, color = INK, room = Infinity, time = 9, still = [] }: BlockOptions = {}) {
  let height = 0.34
  const tall = (value: number) => blockHeight(lines, value) / 100 * width
  while (tall(height) > room && height > 0.06) height -= 0.004
  const size = tall(height) > room ? width * room / tall(height) : width

  const rows = lines.map((line, row) => {
    const settled = still.includes(row) ? 1 : ease(time, row * 0.05, 0.6)
    // Dopo l'entrata un'onda leggera attraversa le lettere, così il titolo non sembra una foto.
    const wave = (i: number) => 1 + 0.28 * settled * Math.exp(-(((i + 0.5) / line.length - (time - 0.5) / 1.6 + row * 0.12) ** 2) * 16)
    const start = (i: number) => (row + i) % 2 ? 2.6 : 0.5
    const { size: font, height: own, letters } = fitLine(line, height, [...line].map((_, i) => mix(start(i), 1, settled) * (time < 9 ? wave(i) : 1)))
    const px = (value: number) => (value / 100 * size).toFixed(2)
    const gap = row === 0 ? 0 : font * (ACCENTS.test(line) ? 0.26 : 0.048)
    const spans = letters.map(({ char, stretch }) => `<span style="font-stretch:${stretch.toFixed(2)}%">${char}</span>`).join('')
    return `<div class="row" style="font-size:${px(font)}px;height:${px(own)}px;margin-top:${px(gap)}px">${spans}</div>`
  }).join('')
  return { html: `<div class="block" style="left:${x}px;top:${y}px;width:${size}px;color:${color}">${rows}</div>`, height: tall(height) * size / width }
}

export function text(content: string, { x = 90, y = 0, width = 900, size = 54, color = INK, weight = 500, bottom = false, align = 'left', opacity = 1 } = {}) {
  return `<p style="left:${x}px;${bottom ? 'bottom' : 'top'}:${y}px;width:${width}px;font-size:${size}px;font-weight:${weight};color:${color};text-align:${align};opacity:${opacity}">${content}</p>`
}

export const fill = (color: string, extra = '') => `<div style="inset:0;background:${color};${extra}"></div>`
export const photo = (src: string, { x = 0, y = 0, width = 1080, height = 1350, focus = '50% 50%', zoom = 1 } = {}) =>
  `<div style="left:${x}px;top:${y}px;width:${width}px;height:${height}px;overflow:hidden"><img src="${src}" style="width:100%;height:100%;object-fit:cover;object-position:${focus};scale:${zoom}"></div>`

/** Il telefono della landing: bordo nero e schermo 390 × 844. `screen` è l'HTML dentro lo schermo, in pixel da 390 di larghezza. */
export function phone(screen: string, { x = 0, y = 0, width = 560, tilt = 0, border = INK, opacity = 1 } = {}) {
  const edge = width * 0.026
  const inner = width - edge * 2
  return `<div style="left:${x}px;top:${y}px;width:${width}px;height:${inner * 844 / 390 + edge * 2}px;border:${edge}px solid ${border};border-radius:${width * 0.145}px;overflow:hidden;background:#fff;rotate:${tilt}deg;opacity:${opacity}">
    <div style="left:0;top:0;width:390px;height:844px;transform-origin:0 0;scale:${inner / 390}">${screen}</div></div>`
}
export const screen = (name: string, y = 0) => `<img src="schermate/${name}.webp" style="left:0;top:${y}px;width:390px">`
/** Il dito: un cerchio che si stringe quando tocca. */
export const finger = (x: number, y: number, press = 0, size = 46, color = 'rgb(21 18 14 / .55)') =>
  `<div style="left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px;border-radius:50%;background:${color};border:3px solid #fff;box-sizing:border-box;scale:${1 - press * 0.22}"></div>`

export const wordmark = (color: 'nero' | 'giallo', width: number, x: number, y: number) =>
  `<img src="../public/marchio/scritta${color === 'giallo' ? '-giallo' : ''}.svg" style="left:${x}px;bottom:${y}px;width:${width}px">`
