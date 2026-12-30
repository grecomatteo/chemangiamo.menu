/** Varianti di gioco del logo per i social: colori, composizioni, motivi, adesivi. Il logo ufficiale non cambia. */
import wordmarkFile from '../public/marchio/scritta.svg'
import blockFile from '../public/marchio/blocco.svg'
import { INK, WHITE, YELLOW, block, fill, text } from './pezzi'
import { mascot, mascots, type Pose } from './mascotte'

/** Fondo e lettere. Ogni coppia si legge anche da lontano (contrasto almeno 3:1). */
export const FLAVORS: Record<string, [string, string]> = {
  Zafferano: [YELLOW, INK], Carbone: [INK, YELLOW], Farina: [WHITE, INK], Pomodoro: ['#d93a24', '#fff1d6'],
  Fragola: ['#ffb3c8', '#3a0d20'], Basilico: ['#1f5b3a', '#ffcd12'], Mirtillo: ['#2b2a6b', '#ffb3c8'], Crema: ['#fff1d6', '#c9301c'],
}
const shape = (file: string) => /\sd="([^"]+)"/.exec(file)![1]!
export const logoSvg = (kind: 'scritta' | 'blocco', color: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${kind === 'scritta' ? '0 0 1090 130' : '0 0 547 547'}"><path fill="${color}" fill-rule="evenodd" d="${shape(kind === 'scritta' ? wordmarkFile : blockFile)}"/></svg>`
export const STICKERS: Record<string, Pose> = {
  saluta: { arms: [-0.7, 0.9], mouth: 0.6 }, 'ha-fame': { mouth: 1, wide: 1.1, look: [0, 0.6] }, sazio: { wide: 1.4, squash: 0.94, blink: 1 }, scettico: { mood: 'scettico', look: [0.9, 0.1] },
  stupito: { mood: 'stupito', mouth: 0.8, arms: [0.9, 0.9], squash: 1.05 }, serve: { prop: 'vassoio', arms: [-0.6, 0.9], look: [0.6, -0.5] }, 'mostra-il-menu': { prop: 'telefono', arms: [-0.7, 0.6], look: [0.7, 0] }, 'fa-l-occhiolino': { arms: [0.3, -0.8], look: [-0.5, 0], lean: -6, mouth: 0.4 },
}
export const stickerSvg = (pose: Pose, body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 520"><g transform="translate(60 60)">${mascots.mo({ ...pose, body })}</g></svg>`

const at = (svg: string, x: number, y: number, width: number, extra = '') => svg.replace('<svg ', `<svg width="${width}" style="left:${x}px;top:${y}px;overflow:visible;${extra}" `)
const box = (x: number, y: number, w: number, h: number, color: string, inside = '') => `<div style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${color};overflow:hidden">${inside}</div>`
const flavors = Object.entries(FLAVORS)

const colors = flavors.map(([name, [back, ink]], i) =>
  box((i % 2) * 540, Math.floor(i / 2) * 337.5, 540, 338, back, at(logoSvg('blocco', ink), 36, 42, 254) + text(name, { x: 324, y: 250, width: 200, size: 32, color: ink, weight: 600 }) + mascot('mo', { body: ink, look: [-0.6, 0], arms: [-0.7, i % 2 ? 0.8 : -0.7] }, 318, 60, 180))).join('')

const layouts = (() => {
  const pieces: [string[], number, number, number, number, number][] = [
    // righe, x, y, larghezza, altezza massima, sapore
    [['CHE', 'MANGIAMO?'], 50, 50, 440, 400, 3], [['CHE MAN', 'GIAMO?'], 590, 50, 440, 400, 6],
    [['CHE', 'MAN', 'GIA', 'MO?'], 50, 500, 440, 360, 5], [['CHE', 'SI', 'MANGIA'], 590, 500, 440, 360, 4],
    [['CHE MANGIAMO?'], 50, 960, 980, 340, 1],
  ]
  return pieces.map(([lines, x, y, width, room, flavor]) => {
    const [back, ink] = flavors[flavor]![1]
    const made = block(lines, width, { color: ink, room })
    const full = width > 500
    return box(full ? 0 : x - 50, y - 50, full ? 1080 : 540, full ? 440 : 461, back) + block(lines, width, { x, y: y + (room - made.height) / 2 - (full ? 0 : 22), color: ink, room }).html
  }).join('')
})()

const pattern = (back: string, ink: string, accent: string) => fill(back, 'overflow:hidden') + Array.from({ length: 11 }, (_, row) =>
  Array.from({ length: 3 }, (_, i) => at(logoSvg('scritta', row % 4 === 2 ? accent : ink), -520 + i * 960 + (row % 2) * 430, -24 + row * 130, 910)).join('')).join('')

/** Adesivo: il disegno con un bordo bianco spesso, come tagliato attorno. */
const cut = (inside: string, x: number, y: number, tilt: number) => `<div style="left:${x}px;top:${y}px;width:480px;height:480px;rotate:${tilt}deg;filter:url(#ritaglio)">${inside}</div>`
const OUTLINE = '<svg width="0" height="0"><filter id="ritaglio" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="9"/><feComponentTransfer><feFuncA type="linear" slope="18" intercept="-.9"/></feComponentTransfer><feComposite in2="SourceAlpha" operator="over" result="forma"/><feFlood flood-color="#fff"/><feComposite in2="forma" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></svg>'
const stickers = fill('#d93a24') + OUTLINE
  + cut(at(logoSvg('blocco', INK), 0, 0, 330), 90, 90, -7) + cut(mascot('mo', { ...STICKERS.serve, body: INK }, 0, 0, 430), 540, 60, 6)
  + cut(block(['HO', 'FAME'], 330, {}).html, 570, 600, 8) + cut(mascot('mo', { ...STICKERS['ha-fame'], body: YELLOW }, 0, 0, 460), 100, 500, -5)
  + cut(block(['È FINITO'], 400, {}).html, 70, 1130, -4) + cut(mascot('mo', { ...STICKERS.stupito, body: INK }, 0, 0, 340), 670, 950, 5)

const withFace = (() => {
  const face = (left: number, top: number, width: number, height: number, ink: string) => {
    const r = Math.min(height * 0.2, width * 0.19)
    return [0.29, 0.71].map(side => `<div style="left:${left + width * side - r * 1.32}px;top:${top - r * 1.3}px;width:${r * 2.64}px;height:${r * 2.64}px;border-radius:50%;background:${ink}"></div><div style="left:${left + width * side - r}px;top:${top - r}px;width:${r * 2}px;height:${r * 2}px;border-radius:50%;background:#fff"></div><div style="left:${left + width * side - r * 0.2}px;top:${top - r * 0.75}px;width:${r}px;height:${r}px;border-radius:50%;background:${INK}"></div>`).join('')
  }
  const big = 760 / 547
  return fill(YELLOW) + at(logoSvg('blocco', INK), 160, 130, 760) + face(160 + 310.5 * big, 130 + 417 * big, 236.5 * big, 130 * big, INK)
    + box(0, 1010, 1080, 340, INK, at(logoSvg('scritta', YELLOW), 90, 130, 900) + face(90 + 988 * 900 / 1090 + 9, 130, 84, 107, YELLOW))
})()

/** Gli adesivi uno per uno, 1080 × 1080 su fondo trasparente: li salva pacchetto.mjs. */
const alone = (inside: string) => OUTLINE + `<div style="inset:0;filter:url(#ritaglio)">${inside}</div>`
const phrase = (lines: string[]) => { const { height } = block(lines, 900, { room: 900 }); return alone(block(lines, 900, { y: (1080 - height) / 2, room: 900 }).html) }
export const singles: Record<string, string> = {
  'logo': alone(at(logoSvg('blocco', INK), 0, 0, 900).replace('left:0px;top:0px', 'left:90px;top:90px')),
  'ho-fame': phrase(['HO', 'FAME']), 'e-finito': phrase(['È FINITO']), 'che-si-mangia': phrase(['CHE SI', 'MANGIA']),
  ...Object.fromEntries(Object.entries(STICKERS).flatMap(([name, pose]) => [['mo', INK], ['mo-giallo', YELLOW]].map(([who, body]) => [`${who}-${name}`, alone(mascot('mo', { ...pose, body }, 170, 60, 740))]))),
  'pidieffe-scontroso': alone(mascot('pidieffe', { arms: [-0.8, -0.8] }, 130, 60, 880)), 'pidieffe-spaventato': alone(mascot('pidieffe', { mood: 'stupito', mouth: 0.7, arms: [0.8, 0.8] }, 130, 60, 880)),
}

export const variants: Record<string, string[]> = { varianti: [colors, layouts, withFace, pattern(YELLOW, INK, '#d93a24'), pattern('#ffb3c8', '#3a0d20', '#d93a24'), stickers] }
