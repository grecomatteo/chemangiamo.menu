/**
 * Video verticali, 1080 × 1920. Ogni fotogramma dipende solo dal tempo, quindi si può rifare identico.
 * Le parole stanno tra 270 e 1250 px dall'alto: sotto ci sono la didascalia e i pulsanti di Instagram.
 * Un tempo di musica dura mezzo secondo: le scene cambiano sul tempo.
 */
import wordmarkFile from '../public/marchio/scritta.svg'
import { mascot, type Pose } from './mascotte'
import { INK, WHITE, YELLOW, block, ease, fill, finger, glide, mix, phone, screen, text } from './pezzi'

interface Scene { at: number, html: (time: number) => string }
export interface Sound { at: number, kind: 'colpo' | 'tocco' | 'soffio' | 'campanello' | 'stop' }
/** Una battuta detta a voce. Le voci sono in voce.py; con `caption` la frase si legge anche sotto, per chi guarda senza audio. */
export interface Line { at: number, who: string, say: string, speed?: number, caption?: number }
export interface Video { length: number, scenes: Scene[], sounds: Sound[], /** Quando suona la base ritmica. */ music: [number, number][], voice?: Line[] }

/** Quanto è forte la voce in ogni fotogramma: la scrive crea.mjs, e muove la bocca di chi parla. */
const levels: Record<string, { who: string, from: number, to: number, level: number[] }[]> = {}
export const setLevels = (name: string, lines: typeof levels[string]) => { levels[name] = lines }
let talking: Record<string, number> = {}
const talk = (who: string) => talking[who] ?? 0

const TOP = 300
const title = (lines: string[], back: string, options: { still?: number[], room?: number, under?: string } = {}) => (time: number) => {
  const ink = back === INK ? YELLOW : INK
  const made = block(lines, 900, { y: TOP, color: ink, time, still: options.still, room: options.room ?? 900 })
  return fill(back) + made.html
    + (options.under ? text(options.under, { y: TOP + made.height + 44, size: 56, color: back === INK ? WHITE : INK, opacity: ease(time, 0.25, 0.3) }) : '')
}

/** Chiusura uguale per tutti: il blocco del logo e la firma. */
const closing = (time: number) => {
  const made = block(['CHE', 'MAN', 'GIA', 'MO'], 640, { x: 220, y: 340, time, room: 700 })
  return fill(YELLOW) + made.html
    + text('Che mangiamo?<br>È scritto qui.', { x: 90, width: 900, y: 1130, size: 64, weight: 600, align: 'center', opacity: ease(time, 0.5, 0.4) })
}
const demo = (color: string) => text('Locali inventati per la demo.', { x: 0, width: 1080, y: 210, size: 30, align: 'center', color })

/** Una faccia del prodotto: titolo sopra, telefono che sale e scorre. */
const face = (lines: string[], back: string, ink: string, name: string) => (time: number) =>
  fill(back) + demo(ink) + block(lines, 900, { y: TOP, color: ink, time, room: 330 }).html
  + phone(screen(`${name}-copertina`, -844 * glide(time, 0.55, 0.6)) + screen(`${name}-menu`, 844 - 844 * glide(time, 0.55, 0.6)), { x: 210, y: mix(1100, 690, ease(time, 0, 0.6)), width: 660 })

// --- 1. Hai scelto anche le sedie: perché esistiamo
const PDF_ZOOM = (time: number) => {
  const close = glide(time, 0.7, 0.5) - glide(time, 1.7, 0.4)
  return `<div style="inset:0;background:#6b6b6b"></div><img src="schermate/pdf.webp" style="left:0;top:146px;width:390px;transform-origin:22% 40%;scale:${1 + close * 1.9}">`
}
const sedie: Video = {
  length: 17,
  music: [[0, 4], [7, 17]],
  scenes: [
    { at: 0, html: title(['HAI', 'SCELTO', 'LE LUCI'], YELLOW) },
    { at: 1, html: title(['HAI', 'SCELTO', 'LA MUSICA'], INK, { still: [0, 1] }) },
    { at: 2, html: title(['HAI', 'SCELTO', 'LE SEDIE'], WHITE, { still: [0, 1] }) },
    { at: 3, html: title(['PURE IL', 'CESTINO', 'DEL PANE'], YELLOW) },
    { at: 4, html: time => fill('#e9e7e2') + block(['POI IL MENU', 'È UN PDF'], 900, { y: TOP, time, room: 330 }).html + phone(PDF_ZOOM(time), { x: 210, y: 690, width: 660 }) },
    { at: 7, html: title(['IL MENU', 'È IL PRIMO', 'PIATTO'], YELLOW, { under: 'È quello che assaggiano tutti.' }) },
    { at: 9.5, html: face(['I TUOI', 'COLORI'], '#e8452f', '#fff1d6', 'sottosopra') },
    { at: 11, html: face(['LE TUE', 'FOTO'], '#ffb3c8', '#3a0d20', 'brinami') },
    { at: 12.5, html: face(['IL TUO', 'CARATTERE'], '#16281f', '#e3b34a', 'zerbinotti') },
    { at: 14, html: closing },
  ],
  sounds: [
    ...[0, 1, 2, 3].map(at => ({ at, kind: 'colpo' as const })), { at: 4, kind: 'stop' }, { at: 4.7, kind: 'soffio' }, { at: 5.7, kind: 'soffio' },
    { at: 7, kind: 'colpo' }, { at: 9.5, kind: 'soffio' }, { at: 11, kind: 'soffio' }, { at: 12.5, kind: 'soffio' }, { at: 14, kind: 'colpo' },
  ],
}

// --- 2. Trova il doppio cheddar: lo stesso menu, prima in PDF e poi nostro
/** Quanto si ingrandisce il PDF e quale punto del foglio (in centesimi) sta al centro dello schermo. */
const PDF_PATH: [number, number, number, number][] = [
  // secondo, ingrandimento, x, y
  [0, 1, 50, 50], [0.6, 1, 50, 50], [1.1, 3.4, 76, 24], [1.7, 3.4, 78, 44], [2.3, 3.4, 74, 58], [2.7, 1.5, 50, 40], [3.1, 1.5, 48, 42], [3.6, 3.8, 20, 44], [4.4, 3.8, 24, 45.5], [4.9, 3.8, 24, 45.5], [5.3, 3.8, 39, 45.5], [6.5, 3.8, 39, 45.5],
]
function pdfView(time: number) {
  const next = Math.max(1, PDF_PATH.findIndex(([at]) => at > time))
  const [a, b] = [PDF_PATH[next - 1]!, PDF_PATH[next]!]
  const amount = glide(time, a[0], b[0] - a[0])
  const [zoom, x, y] = [1, 2, 3].map(i => mix(a[i]!, b[i]!, amount)) as [number, number, number]
  const [width, height] = [390 * zoom, 552 * zoom]
  const spread = (zoom - 1) / 2.8
  const moving = a[1] !== b[1]
  const pull = moving ? 40 + spread * 90 : 95
  return {
    html: `<div style="inset:0;background:#6b6b6b"></div><img src="schermate/pdf.webp" style="left:${195 - width * x / 100}px;top:${422 - height * y / 100}px;width:${width}px">`
      + finger(195 + pull * 0.62, 470 - pull, 1) + finger(195 - pull * 0.62, 470 + pull, 1),
  }
}
const BURGER_SCROLL = 822
const ours = (time: number) => {
  const tapped = time > 0.75
  const scroll = BURGER_SCROLL * glide(time, 0.8, 0.6)
  const found = ease(time, 1.55, 0.35)
  const x = mix(230, 147, glide(time, 0.2, 0.4)) + mix(0, 135, glide(time, 1.3, 0.4))
  const y = mix(420, 107, glide(time, 0.2, 0.4)) + mix(0, 190, glide(time, 1.3, 0.4))
  return screen('hamburgeria-lungo', -scroll)
    + `<div style="left:0;top:0;width:390px;height:137px;overflow:hidden">${screen(tapped ? 'hamburgeria-burger' : 'hamburgeria-menu')}</div>`
    + `<div style="left:197px;top:181px;width:179px;height:245px;box-sizing:border-box;border:${6 * found}px solid ${YELLOW};border-radius:20px;opacity:${found}"></div>`
    + finger(x, y, Math.max(0, 1 - Math.abs(time - 0.75) * 8))
}
const cheddar: Video = {
  length: 17,
  music: [[0, 2], [9, 17]],
  scenes: [
    { at: 0, html: title(['TROVA IL', 'DOPPIO', 'CHEDDAR'], YELLOW, { under: 'Sei seduto. Hai fame. Via.' }) },
    { at: 2, html: time => fill('#e9e7e2') + block(['2 DITA'], 900, { y: 270, time, room: 210 }).html + text('Menu in PDF', { y: 510, size: 50, weight: 700 }) + phone(pdfView(time).html, { x: 190, y: 620, width: 700 }) },
    { at: 8.5, html: title(['SI È', 'FREDDATO'], INK) },
    { at: 10, html: time => fill('#1f5b3a') + block(['1 DITO'], 900, { y: 270, time, room: 210, color: WHITE }).html + text('Lo stesso menu, fatto da noi', { y: 510, size: 50, weight: 700, color: WHITE }) + phone(ours(time), { x: 190, y: 620, width: 700 }) },
    { at: 13, html: title(['LE DITA', 'SERVONO', 'PER LE', 'PATATINE'], YELLOW) },
    { at: 14.5, html: closing },
  ],
  sounds: [
    { at: 0, kind: 'colpo' }, { at: 1, kind: 'colpo' }, { at: 2, kind: 'stop' }, ...[2.7, 3.4, 4.4, 5.2, 7].map(at => ({ at, kind: 'soffio' as const })),
    { at: 8.5, kind: 'colpo' }, { at: 10, kind: 'colpo' }, { at: 10.75, kind: 'tocco' }, { at: 11.6, kind: 'campanello' }, { at: 13, kind: 'colpo' }, { at: 14.5, kind: 'colpo' },
  ],
}

// --- 3. Il tiramisù è finito: una funzione, in dieci secondi
const slideTo = (name: string, time: number) => `<div style="left:${390 * (1 - ease(time, 0, 0.5))}px;top:0;width:390px;height:844px">${screen(name)}</div>`
const tiramisu: Video = {
  length: 14.5,
  music: [[0, 4.5], [8, 14.5]],
  voice: [
    { at: 0.05, who: 'cameriera', say: 'Un tiramisù al quattro.' }, { at: 1.55, who: 'cameriere', say: 'E uno al sette.' }, { at: 3.1, who: 'cuoco', say: 'È finito.' },
    { at: 5, who: 'voce', say: 'Un tocco dal telefono, a metà servizio.' }, { at: 7.8, who: 'voce', say: 'E lo sa anche il menu.' }, { at: 10.1, who: 'cuoco', say: 'Resta il babà.' }, { at: 11.8, who: 'voce', say: 'Che mangiamo? È scritto qui.' },
  ],
  scenes: [
    { at: 0, html: title(['TAVOLO 4', 'VUOLE IL', 'TIRAMISÙ'], YELLOW) },
    { at: 1.5, html: title(['TAVOLO 7', 'VUOLE IL', 'TIRAMISÙ'], WHITE, { still: [1, 2] }) },
    { at: 3, html: title(['IL TIRAMISÙ', 'È FINITO'], INK, { under: 'E il menu non lo sa.' }) },
    { at: 4.5, html: (time) => {
      const press = Math.max(0, 1 - Math.abs(time - 1.2) * 7)
      const done = time > 1.2
      return fill(YELLOW) + block(['UN TOCCO'], 900, { y: 270, time, room: 210 }).html + text('Dal telefono, a metà servizio.', { y: 510, size: 50, weight: 600 })
        + phone(screen(done ? 'admin-esaurito' : 'admin-disponibile', -170) + finger(mix(250, 325, glide(time, 0.3, 0.7)), mix(330, 460, glide(time, 0.3, 0.7)), press), { x: 190, y: 620, width: 700 })
    } },
    { at: 7.5, html: time => fill('#ffa9bd') + block(['ORA LO SA'], 900, { y: 270, time, room: 210, color: '#2b0d08' }).html + text('Il menu di chi è già seduto, aggiornato.', { y: 510, size: 50, weight: 600, color: '#2b0d08' })
      + phone(screen('admin-esaurito', -170) + slideTo('tiramisu-esaurito', time), { x: 190, y: 620, width: 700 }) },
    { at: 10, html: title(['RESTA', 'IL BABÀ'], INK) },
    { at: 11.5, html: closing },
  ],
  sounds: [
    { at: 0, kind: 'colpo' }, { at: 1.5, kind: 'colpo' }, { at: 3, kind: 'colpo' }, { at: 4.5, kind: 'stop' }, { at: 5.7, kind: 'tocco' }, { at: 7.5, kind: 'soffio' }, { at: 8, kind: 'campanello' },
    { at: 10, kind: 'colpo' }, { at: 11.5, kind: 'colpo' },
  ],
}

// --- Presentazione della mascotte: il logo si sveglia e una sua lettera ha fame
const hop = (time: number, start: number, length = 0.5) => { const x = (time - start) / length; return x > 0 && x < 1 ? 4 * x * (1 - x) : 0 }
const chomp = (time: number, bites: number[]) => Math.max(0, ...bites.map(at => time < at ? glide(time, at - 0.28, 0.24) : 1 - ease(time, at, 0.12)))
const blinks = (time: number, at: number[]) => Math.max(0, ...at.map(start => hop(time, start, 0.16)))
/** Le lettere della scritta orizzontale, con il bordo destro di ognuna. L'ultima O è Mo. */
const shapes = /\sd="([^"]+)"/.exec(wordmarkFile)![1]!.split(/(?=M)/)
const GLYPHS = [[0], [1], [2], [3], [4, 5], [6], [7], [8], [9, 10], [11]].map(parts => ({ path: parts.map(i => shapes[i]).join(''), right: Math.max(...shapes[parts[0]!]!.match(/-?[\d.]+ -?[\d.]+/g)!.map(pair => parseFloat(pair))) }))
const LAST_O = shapes.slice(12).join('')
const mascotte: Video = {
  length: 14.5,
  music: [[0, 3], [6.5, 14.5]],
  voice: [
    { at: 0.1, who: 'voce', say: 'Questa era la nostra scritta.', caption: 1200 }, { at: 2, who: 'mo', say: 'Che si mangia?', caption: 1200 },
    { at: 3.6, who: 'voce', say: 'No. Fermo. È il logo.', caption: 1200 }, { at: 6.65, who: 'mo', say: 'Ciao! Sono Mo.' }, { at: 9.1, who: 'mo', say: 'Ho sempre fame.' }, { at: 11.8, who: 'voce', say: 'Che mangiamo? È scritto qui.' },
  ],
  scenes: [
    // La parola intera; l'ultima O apre gli occhi, scende e si mangia le altre lettere da destra a sinistra.
    { at: 0, html: (time) => {
      const bites = GLYPHS.map((_, i) => 3 + (GLYPHS.length - 1 - i) * 0.3)
      const eaten = bites.filter(at => at <= time).length
      const base = 1010
      const letters = GLYPHS.map(({ path }, i) => time < bites[i]! ? `<path d="${path}"/>` : '').join('') + (time < 1 ? `<path d="${LAST_O}" fill-rule="evenodd"/>` : '')
      const word = `<svg viewBox="0 0 1090 130" width="1000" style="left:40px;top:${base - 119}px;overflow:visible" fill="${INK}" fill-rule="evenodd">${letters}</svg>`
      if (time < 1) return fill(YELLOW) + word
      // Il centro di Mo segue la lettera che sta per mangiare.
      const size = mix(232, 330, glide(time, 1.7, 0.6)) * (1 + eaten * 0.035)
      const stops = [990, ...GLYPHS.map(({ right }) => 40 + right * 1000 / 1090 + 70).reverse()]
      const along = Math.min(stops.length - 1, Math.max(0, (time - 2.7) / 0.3))
      const next = Math.min(stops.length - 1, Math.floor(along) + 1)
      const center = mix(mix(stops[Math.floor(along)]!, stops[next]!, along % 1), 540, glide(time, 5.9, 0.5))
      const jump = hop(time, 1.7, 0.6)
      const pose: Pose = {
        look: time < 1.6 ? [Math.sin((time - 1) * 9) > 0 ? 0.9 : -0.9, 0] : time < 5.9 ? [-0.9, 0.2] : [0, 0], blink: blinks(time, [0.95, 1.35, 6.2]),
        mouth: Math.max(talk('mo'), time < 2.4 ? 0 : chomp(time, bites)), wide: mix(0.7, 1, glide(time, 1.7, 0.6)) + eaten * 0.045, squash: 1 + jump * 0.12, step: Math.sin(time * 20) * (time > 2.7 && time < 5.9 ? 1 : 0), arms: [-0.6, time > 1.6 ? 0.4 : -0.8],
      }
      return fill(YELLOW) + word + mascot('mo', pose, center - size / 2, base - size * mix(0.865, 0.96, glide(time, 1.7, 0.6)) - jump * 200, size)
    } },
    { at: 6.5, html: time => fill(YELLOW) + block(['CIAO', 'SONO MO'], 900, { y: 270, time, room: 430 }).html
      + mascot('mo', { mouth: talk('mo'), arms: [-0.7, 0.7 + Math.sin(time * 12) * 0.25], look: [0, -0.1], blink: blinks(time, [1.5]), squash: 1 + Math.sin(time * 6.28) * 0.02, wide: 1.1 }, 190, mix(1300, 760, ease(time, 0, 0.5)), 700) },
    { at: 9, html: time => fill(INK) + block(['HO', 'SEMPRE', 'FAME'], 900, { y: 270, time, room: 640, color: YELLOW }).html
      + mascot('mo', { body: YELLOW, mouth: Math.max(talk('mo'), chomp(time, [1.4, 1.65, 1.9])), arms: [-0.6, 0.9], prop: time < 1.9 ? 'vassoio' : '', look: [0.6, -0.4], wide: 1 + 0.22 * ease(time, 1.9, 0.3), squash: 1 - hop(time, 1.9, 0.3) * 0.12 }, 215, 960, 600) },
    { at: 11.5, html: closing },
  ],
  sounds: [{ at: 1, kind: 'tocco' }, { at: 1.7, kind: 'soffio' }, ...GLYPHS.map((_, i) => ({ at: 3 + i * 0.3, kind: 'tocco' as const })), { at: 6.5, kind: 'colpo' }, { at: 9, kind: 'colpo' }, { at: 10.9, kind: 'campanello' }, { at: 11.5, kind: 'colpo' }],
}

/** Provini delle voci: la stessa frase, una voce per volta. */
const VOICES: [string, string, string, string][] = [['A', 'voce-a', 'Uomo, vivace', YELLOW], ['B', 'voce-b', 'Uomo, profondo', '#ffb3c8'], ['C', 'voce-c', 'Donna, da annuncio', WHITE], ['D', 'voce-d', 'Donna, decisa', '#8fb8ff'], ['E', 'voce-e', 'Donna, giocosa', '#fff1d6']]
const TURN = 7.5
const provini: Video = {
  length: VOICES.length * TURN,
  music: [],
  voice: VOICES.map(([, who], i) => ({ at: i * TURN + 0.4, who, say: 'Il tiramisù è finito, ma il menu non lo sa. Con noi lo togli dal telefono, a metà servizio.' })),
  scenes: VOICES.map(([letter, who, about, back], i) => ({ at: i * TURN, html: (time: number) => fill(back) + block([letter], 420, { x: 330, y: 270, time }).html + text(about, { y: 660, size: 60, weight: 700, align: 'center' })
    + mascot('mo', { mouth: talk(who), arms: [-0.6, 0.3 + talk(who) * 0.5], look: [0, -0.1], blink: blinks(time, [2.1, 4.6]) }, 240, 760, 600) })),
  sounds: VOICES.map((_, i) => ({ at: i * TURN, kind: 'tocco' as const })),
}

export const videos: Record<string, Video> = { '13-voci': provini, '10-mascotte': mascotte, '03-video-sedie': sedie, '06-video-doppio-cheddar': cheddar, '08-video-tiramisu': tiramisu }

export function frame(name: string, time: number): string {
  const { scenes, voice = [] } = videos[name]!
  const spoken = (levels[name] ?? []).map((line, i) => ({ ...line, caption: voice[i]?.caption, say: voice[i]?.say })).filter(({ from, to }) => time >= from && time < to)
  talking = Object.fromEntries(spoken.map(({ who, from, level }) => [who, level[Math.floor((time - from) * 30)] ?? 0]))
  const scene = scenes.findLast(({ at }) => at <= time)!
  return scene.html(time - scene.at) + spoken.filter(({ caption }) => caption).map(({ say, caption }) =>
    `<div style="left:90px;top:${caption}px;width:900px;display:flex;justify-content:center"><span style="padding:14px 30px 18px;border-radius:18px;background:${INK};color:${WHITE};font-size:56px;font-weight:700">${say}</span></div>`).join('')
}
