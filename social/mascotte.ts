/** I personaggi in gara. Si muovono cambiando pochi numeri: la posa. */
import { INK, WHITE, YELLOW, mix } from './pezzi'

export interface Pose {
  /** Dove guarda, da -1 a 1. */
  look?: [number, number]
  /** Bocca: da 0 (chiusa) a 1 (spalancata). */
  mouth?: number
  mood?: 'contento' | 'stupito' | 'scettico'
  blink?: number
  /** Schiacciata verso terra (sotto 1) o tirata in alto (sopra 1). */
  squash?: number
  /** Larghezza del corpo, come le lettere del logo che si allargano. */
  wide?: number
  /** Mani: altezza da -1 (giù) a 1 (su), sinistra e destra. */
  arms?: [number, number]
  step?: number
  lean?: number
  prop?: 'vassoio' | 'telefono' | ''
  body?: string, skin?: string
}
const TOMATO = '#e8452f'
const TONGUE = '#ff9a86'
const rect = (x: number, y: number, w: number, h: number, r: number, fill: string, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`
const limb = (path: string, color: string, width = 26) => `<path d="${path}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`

function eye(x: number, y: number, r: number, { look = [0, 0], blink = 0, mood = 'contento' }: Pose, ink: string, white = WHITE) {
  if (blink > 0.85) return limb(`M${x - r * 0.75} ${y}Q${x} ${y + r * 0.5} ${x + r * 0.75} ${y}`, white, r * 0.28)
  const open = 1 - blink
  const pupil = mood === 'stupito' ? 0.36 : 0.56
  const lid = mood === 'scettico' ? `<path d="M${x - r * 1.05} ${y - r * 0.15}A${r * 1.05} ${r * 1.05} 0 0 1 ${x + r * 1.05} ${y - r * 0.15}Z" fill="${ink}"/>` : ''
  return `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * open}" fill="${white}"/><ellipse cx="${x + look[0] * r * 0.4}" cy="${y + look[1] * r * 0.4}" rx="${r * pupil}" ry="${r * pupil * open}" fill="${INK}"/>${lid}`
}
function mouth(x: number, y: number, width: number, height: number, { mouth: open = 0, mood = 'contento' }: Pose, light: string) {
  if (open < 0.06) {
    return mood === 'scettico' ? limb(`M${x - width * 0.22} ${y + 6}L${x + width * 0.24} ${y - 6}`, light, 11) : limb(`M${x - width * 0.3} ${y - 8}Q${x} ${y + 24} ${x + width * 0.3} ${y - 8}`, light, 11)
  }
  const w = mix(width * 0.42, mood === 'stupito' ? width * 0.45 : width, open)
  const h = mix(14, height, open)
  const [left, top] = [x - w / 2, y - h * 0.42]
  const r = Math.min(w, h) * 0.42
  const id = `b${Math.round(left * 10)}_${Math.round(h * 10)}`
  return `<clipPath id="${id}">${rect(left, top, w, h, r, INK)}</clipPath><g clip-path="url(#${id})">${rect(left, top, w, h, 0, TOMATO)}<ellipse cx="${x}" cy="${top + h * 1.02}" rx="${w * 0.36}" ry="${h * 0.34}" fill="${TONGUE}"/>${mood === 'stupito' ? '' : rect(left + w * 0.12, top - 4, w * 0.76, h * 0.2 + 4, 5, WHITE)}</g>`
}
/** Quello che tiene nella mano, nel punto dato. */
function held(prop: Pose['prop'], x: number, y: number, ink: string) {
  if (prop === 'vassoio') return `${rect(x - 62, y - 30, 124, 13, 6, ink)}<path d="M${x - 46} ${y - 34}a46 42 0 0 1 92 0z" fill="${WHITE}" stroke="${ink}" stroke-width="9"/><circle cx="${x}" cy="${y - 82}" r="9" fill="${ink}"/>`
  if (prop === 'telefono') return `<g transform="rotate(8 ${x} ${y})">${rect(x - 30, y - 92, 60, 104, 12, ink)}${rect(x - 24, y - 86, 48, 92, 7, WHITE)}${rect(x - 18, y - 80, 36, 30, 4, TOMATO)}${rect(x - 18, y - 44, 36, 7, 3, ink)}${rect(x - 18, y - 31, 24, 7, 3, ink)}${rect(x - 18, y - 18, 30, 7, 3, ink)}</g>`
  return ''
}
const legs = (left: number, right: number, top: number, step: number, color: string) =>
  [left, right].map((x, i) => rect(x - 21, top, 42, 384 - top - Math.max(0, i ? step : -step) * 22, 9, color)).join('')
/** Braccio che parte da (x, y); `up` alza la mano. `side` è -1 a sinistra e 1 a destra. */
function arm(x: number, y: number, side: number, up: number, color: string): [string, number, number] {
  const [hx, hy] = [x + side * 58, y + mix(56, -74, (up + 1) / 2)]
  return [limb(`M${x} ${y}Q${x + side * 56} ${y + mix(20, 26, (up + 1) / 2)} ${hx} ${hy}`, color), hx, hy]
}
const stage = (content: string, { squash = 1, lean = 0 }: Pose) =>
  `<g transform="translate(200 384) rotate(${lean}) scale(${2 - squash} ${squash}) translate(-200 -384)">${content}</g>`

/** Mo: l'ultima O del logo. La fessura della lettera è la bocca. */
function mo(pose: Pose) {
  const { body = INK, wide = 1, arms = [-0.8, -0.8], step = 0 } = pose
  const width = 236 * wide
  const [left, top, height] = [200 - width / 2, 140, 206]
  const light = body === INK ? WHITE : INK
  const [armL] = arm(left + 14, 262, -1, arms[0], body)
  const [armR, hx, hy] = arm(left + width - 14, 262, 1, arms[1], body)
  const gap = width * 0.21
  return stage(legs(200 - width * 0.23, 200 + width * 0.23, 320, step, body) + armL + armR + held(pose.prop, hx, hy, body)
    + rect(left, top, width, height, 70, body) + [-1, 1].map(side => `<circle cx="${200 + side * gap}" cy="${top + 8}" r="46" fill="${body}"/>`).join('')
    + [-1, 1].map(side => eye(200 + side * gap, top + 8, 33, pose, body)).join('') + mouth(200, 256, width * 0.66, 118, pose, light), pose)
}

/** Quadro: il codice QR. Due dei tre quadrati agli angoli sono gli occhi. */
function quadro(pose: Pose) {
  const { body = INK, wide = 1, arms = [-0.8, -0.8], look = [0, 0], blink = 0, mood, step = 0 } = pose
  const [cells, unit] = [19, 13]
  const size = cells * unit
  const [left, top] = [200 - size / 2, 100]
  const paper = body === INK ? WHITE : INK
  const cell = (cx: number, cy: number, w = 1, h = 1) => `<rect x="${left + cx * unit}" y="${top + cy * unit}" width="${w * unit + 0.4}" height="${h * unit + 0.4}" fill="${body}"/>`
  let dots = ''
  for (let cy = 0; cy < cells; cy++) {
    for (let cx = 0; cx < cells; cx++) {
      const inEye = cy < 8 && (cx < 8 || cx > 10)
      const inMouth = cy > 9 && cy < 17 && cx > 4 && cx < 14
      if (!inEye && !inMouth && ((cx * 7 + cy * 13 + cx * cy * 3) % 5) < 2) dots += cell(cx, cy)
    }
  }
  const finder = (cx: number) => {
    const h = 5 * (1 - blink)
    const pupil = mood === 'stupito' ? 2 : 3
    return `${cell(cx, 0, 7, 7)}<rect x="${left + (cx + 1) * unit}" y="${top + (1 + (5 - h) / 2) * unit}" width="${5 * unit}" height="${h * unit}" fill="${paper}"/>`
      + cell(cx + 3.5 - pupil / 2 + look[0], 3.5 - pupil * (1 - blink) / 2 + look[1] * (1 - blink), pupil, pupil * (1 - blink)) + (mood === 'scettico' ? cell(cx, 0, 7, 3) : '')
  }
  const [armL] = arm(left - 8, 262, -1, arms[0], body)
  const [armR, hx, hy] = arm(left + size + 8, 262, 1, arms[1], body)
  return stage(legs(150, 250, 340, step, body) + armL + armR + held(pose.prop, hx, hy, body)
    + `<g transform="translate(200 0) scale(${wide} 1) translate(-200 0)">${rect(left - 18, top - 18, size + 36, size + 36, 26, body)}${rect(left - 9, top - 9, size + 18, size + 18, 17, paper)}${dots}${finder(0)}${finder(12)}</g>`
    + mouth(200, 266, 112, 84, pose, body), pose)
}

/** Din: il campanello del passavivande. Quando parla la campana si solleva dalla base. */
function din(pose: Pose) {
  const { body = INK, wide = 1, arms = [-0.8, -0.8], mouth: open = 0, step = 0 } = pose
  const half = 138 * wide
  const gape = open * 58
  const base = 318
  const [armL] = arm(200 - half + 16, 268, -1, arms[0], body)
  const [armR, hx, hy] = arm(200 + half - 16, 268, 1, arms[1], body)
  const smile = body === INK ? WHITE : INK
  return stage(legs(148, 252, 340, step, body) + rect(200 - half - 16, base + 6, half * 2 + 32, 34, 15, body)
    + (open > 0.05 ? rect(200 - half + 16, base - gape - 8, half * 2 - 32, gape + 18, 10, TOMATO) + `<ellipse cx="200" cy="${base + 8}" rx="${half * 0.5}" ry="${gape * 0.5}" fill="${TONGUE}"/>` : '')
    + `<g transform="translate(0 ${-gape}) rotate(${-open * 6} 200 ${base})">${armL}${armR}${held(pose.prop, hx, hy, body)}${rect(190, 116, 20, 50, 4, body)}${rect(168, 100, 64, 28, 14, body)}`
    + `<path d="M${200 - half} ${base}v-26a${half} 134 0 0 1 ${half * 2} 0v26z" fill="${body}"/>`
    + [-1, 1].map(side => eye(200 + side * 48 * wide, 232, 36, pose, body)).join('')
    + (open > 0.05 ? '' : mouth(200, 288, 100, 40, pose, smile)) + '</g>', pose)
}

/** Pidieffe: il cattivo. Foglio A4, scritte minuscole, occhiali spessi e sempre di malumore. */
function pidieffe(pose: Pose) {
  const { body = INK, wide = 1, arms = [-0.8, -0.8], step = 0, mood = 'contento' } = pose
  const half = 104 * wide
  const [left, right, top, bottom] = [200 - half, 200 + half, 62, 342]
  const paper = body === INK ? WHITE : body
  const line = INK
  const edge = body === INK ? INK : body
  const [armL] = arm(left + 4, 250, -1, arms[0], edge)
  const [armR, hx, hy] = arm(right - 4, 250, 1, arms[1], edge)
  const rowsOf = [0, 1, 2, 3, 4].map(i => rect(left + 26, 286 + i * 9, (half * 2 - 52) * [1, 0.8, 0.94, 0.66, 0.88][i]!, 4, 2, line, 'opacity=".55"')).join('')
  const grump = { ...pose, mood: mood === 'contento' && !pose.mouth ? 'scettico' as const : mood }
  return stage(legs(158, 242, 330, step, edge) + armL + armR + held(pose.prop, hx, hy, edge)
    + `<path d="M${left} ${top}H${right - 54}L${right} ${top + 54}V${bottom}H${left}Z" fill="${paper}" stroke="${edge}" stroke-width="15" stroke-linejoin="round"/><path d="M${right - 54} ${top}V${top + 54}H${right}Z" fill="${line}" stroke="${line}" stroke-width="8" stroke-linejoin="round"/>`
    + rect(left + 22, top + 22, 74, 34, 6, TOMATO) + `<text x="${left + 59}" y="${top + 48}" text-anchor="middle" font-family="Hanken Grotesk" font-weight="800" font-size="26" fill="${WHITE}">PDF</text>`
    + rowsOf + [-1, 1].map(side => `<circle cx="${200 + side * 46}" cy="166" r="42" fill="${line}"/>${eye(200 + side * 46, 166, 31, grump, line)}`).join('') + rect(192, 158, 16, 12, 3, line)
    + mouth(200, 242, 110, 66, grump, line), pose)
}

export const mascots = { mo, pidieffe, quadro, din }
export type Mascot = keyof typeof mascots
export function mascot(name: Mascot, pose: Pose, x: number, y: number, size: number) {
  return `<svg viewBox="0 0 400 400" width="${size}" height="${size}" style="position:absolute;left:${x}px;top:${y}px;overflow:visible">${mascots[name](pose)}</svg>`
}

export const CAST: [Mascot, string, string][] = [
  ['mo', 'MO', 'È l’ultima O del logo. La fessura della lettera diventa una bocca, e ha sempre fame.'],
  ['quadro', 'QUADRO', 'È il codice QR. Gli danno la colpa di tutto, ma lui porta solo il menu.'],
  ['din', 'DIN', 'È il campanello della cucina. Suona ogni volta che c’è una cosa da dire.'],
  ['pidieffe', 'PIDIEFFE', 'È il cattivo: scritte minuscole e malumore. Non sostituisce la mascotte, le dà un rivale.'],
]
export { TOMATO, YELLOW }
