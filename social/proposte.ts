/** Tavole delle proposte di mascotte, 1080 × 1350. */
import { INK, WHITE, YELLOW, block, fill, text } from './pezzi'
import { CAST, mascot, type Mascot } from './mascotte'

const sheet = (name: Mascot, title: string, body: string) => {
  const small = (x: number, back: string) => `<div style="left:${x}px;top:890px;width:290px;height:290px;background:${back};border-radius:28px"></div>`
  return fill(YELLOW) + block([title], 420, { y: 90, room: 150 }).html + text(body, { x: 560, y: 84, width: 440, size: 36 })
    + mascot(name, { mouth: 0.75, arms: [-0.5, 0.9], prop: 'vassoio', look: [0.5, -0.3] }, 230, 230, 620)
    + small(90, WHITE) + mascot(name, { mood: 'scettico', look: [0.8, 0.2], arms: [-0.9, -0.9] }, 105, 905, 260)
    + small(395, '#ffb3c8') + mascot(name, { mood: 'stupito', mouth: 0.7, squash: 1.06, arms: [0.8, 0.8] }, 410, 905, 260)
    + small(700, INK) + mascot(name, { body: YELLOW, look: [-0.6, 0], arms: [-0.8, 0.5], prop: 'telefono' }, 715, 905, 260)
    + [96, 56, 32].map((size, i) => mascot(name, {}, 90 + [0, 130, 215][i]!, 1300 - size - 10, size)).join('')
    + text('Si legge anche piccola', { x: 370, y: 1246, size: 30 })
}
export const proposals: Record<string, string[]> = { mascotte: CAST.map(([name, title, body]) => sheet(name, title, body)) }

/** La foto di gruppo e la carta di ogni personaggio: chi è, cosa vuole, che difetto ha. */
const LORE: [Mascot, string, string, string, [string, string, string]][] = [
  ['mo', 'MO', YELLOW, 'Il cliente affamato', ['Sapere che cosa si mangia, prima che arrivi il cameriere.', 'Non aspetta. Se il menu ci mette troppo, si mangia le lettere.', '«Che si mangia?&hairsp;»']],
  ['pidieffe', 'PIDIEFFE', '#8fb8ff', 'Il vecchio menu', ['Restare com’è, dal 2019. È affezionato al locale, ma non vuole cambiare.', 'Si legge solo con due dita, e si offende se glielo dici.', '«Allarga. Di più»']],
  ['quadro', 'QUADRO', '#ffb3c8', 'La spalla', ['Un po’ di riconoscenza. Apre la porta a tutti e nessuno lo saluta.', 'Prende la colpa di quello che c’è dietro la porta.', '«Io porto. Non cucino»']],
  ['din', 'DIN', '#fff1d6', 'La voce della cucina', ['Che la sala sappia le cose prima del cliente.', 'Non sa parlare piano, e non sa aspettare.', '«Din! È finito il tiramisù»']],
]
const card = ([name, title, back, role, [wants, flaw, quote]]: typeof LORE[number]) => {
  const label = (value: string, y: number) => text(value, { x: 90, y, size: 32, weight: 700 })
  return fill(back) + block([title], 560, { y: 90, room: 210 }).html + text(role, { x: 90, y: 318, size: 46, weight: 700 })
    + mascot(name, { mouth: name === 'pidieffe' ? 0 : 0.7, arms: [-0.6, 0.7], look: [-0.4, 0.2], prop: name === 'mo' ? 'vassoio' : name === 'quadro' ? 'telefono' : '' }, 480, 330, 540)
    + label('Che cosa vuole', 880) + text(wants, { y: 922, size: 42, width: 900 }) + label('Il suo difetto', 1040) + text(flaw, { y: 1082, size: 42, width: 900 })
    + text(quote, { y: 1216, size: 56, weight: 800, width: 900 })
}
const group = fill(YELLOW) + block(['A TAVOLA', 'IN QUATTRO'], 900, { y: 90, room: 400 }).html
  + mascot('quadro', { arms: [-0.7, -0.5], look: [0.9, 0.1], mood: 'stupito', mouth: 0.4 }, 40, 915, 430) + mascot('din', { mouth: 0.5, arms: [0.2, 0.9], look: [0.8, 0.3] }, 90, 686, 330)
  + mascot('pidieffe', { arms: [0.4, 0.4], look: [-0.2, 1] }, 520, 560, 400) + mascot('mo', { mouth: 0.95, arms: [0.5, 0.5], look: [0, -0.9] }, 440, 790, 560)
const duo = fill('#8fb8ff') + block(['MO E', 'PIDIEFFE'], 900, { y: 90, room: 420 }).html
  + mascot('pidieffe', { arms: [0.7, 0.7], mood: 'stupito', mouth: 0.5, look: [0, 0.9] }, 310, 500, 460) + mascot('mo', { mouth: 1, arms: [0.5, 0.5], look: [0, -0.9] }, 260, 743, 560)
proposals.lore = [duo, group, ...LORE.map(card)]
