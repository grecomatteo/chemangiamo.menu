/** Post nati con il calendario del lancio, 1080 × 1350 (le storie 1920). Quando escono, e al posto di che cosa, sta in lancio.md. */
import { INK, WHITE, YELLOW, block, fill, phone, screen, text, wordmark } from './pezzi'

const RED = '#d93a24'
const CREAM = '#fff1d6'

/** Titolo pieno in alto, frase in basso, logo se serve. */
function plain(lines: string[], body: string, [back, ink, small]: [string, string, string], { sign = false, room = 830 } = {}) {
  return fill(back) + block(lines, 900, { y: 100, color: ink, room }).html
    + text(body, { y: sign ? 190 : 110, bottom: true, width: 880, color: small })
    + (sign ? wordmark(ink === YELLOW ? 'giallo' : 'nero', 360, 90, 100) : '')
}
const LIGHT: [string, string, string] = [YELLOW, INK, INK]
const DARK: [string, string, string] = [INK, YELLOW, WHITE]
const PAPER: [string, string, string] = [WHITE, INK, INK]

/** L'ultima slide di ogni carosello. */
export const write = plain(['SCRIVICI', 'MENU'], 'Ti mostriamo i tuoi primi piatti già pronti.<br>Rifacciamo il menu del tuo locale.', LIGHT, { sign: true })

/** Una risposta del sondaggio: si tocca davvero solo nella storia, dove Instagram ci mette il suo adesivo. */
const answer = (label: string, y: number, back: string, ink: string) =>
  `<div style="left:90px;top:${y}px;width:900px;height:170px;border-radius:44px;background:${back}"></div>` + text(label, { y: y + 48, size: 62, weight: 800, color: ink, align: 'center' })

export const launch: Record<string, string[]> = {
  '30-carosello-carta': [
    plain(['NON', 'BUTTARE', 'IL MENU', 'DI CARTA'], 'Lo dice chi fa menu digitali.', LIGHT),
    plain(['C’È CHI', 'LO VUOLE', 'IN MANO'], 'E ha ragione. Tieni qualche copia per chi la chiede.', PAPER),
    fill('#1f5b3a') + block(['IL QR FA', 'IL RESTO'], 900, { y: 100, color: WHITE, room: 330 }).html
    + text('La foto del piatto, gli allergeni, il tiramisù finito alle nove.', { y: 465, width: 880, size: 48, color: WHITE })
    + phone(screen('tiramisu-esaurito'), { x: 260, y: 640, width: 560 }),
    plain(['LA CARTA', 'ASPETTA LA', 'RISTAMPA'], 'Nel QR il prezzo cambia subito.', DARK)
    + ['8', '9', '10', '11'].map((price, i, { length }) => text(i < length - 1 ? `<s>${price}</s>` : `${price} €`, { x: 90 + i * 200, y: 740, width: 390, size: 150, weight: 800, color: i < length - 1 ? '#8b857a' : YELLOW })).join(''),
    write,
  ],
  '31-san-valentino': [plain(['DUE CUORI', 'E DUE DITA'], 'Domenica hai la sala piena di coppie.<br>Falle guardare tra loro, non dentro un PDF.', [RED, CREAM, CREAM], { room: 330 })
    // Il gesto di chi allarga lo schermo: due polpastrelli che si allontanano.
    + `<svg viewBox="0 0 100 100" width="560" height="560" style="position:absolute;left:260px;top:460px" fill="none" stroke="${CREAM}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M60 40 88 12M64 12h24v24M40 60 12 88M12 64v24h24"/></svg>`],
  '32-richiesta': [plain(['LA PIZZA', 'SENZA', 'PIZZA'], 'La richiesta più assurda che ti hanno fatto al tavolo?<br>Scrivila qui sotto, la più bella diventa un video.', DARK, { sign: true })],
  '33-sondaggio-storia': [fill(YELLOW) + block(['IL TUO', 'MENU È', 'UN PDF?'], 900, { y: 300, room: 760 }).html
    + answer('Sì', 1110, INK, WHITE) + answer('Purtroppo sì', 1310, WHITE, INK)],
  '34-neanche-un-piatto': [fill(YELLOW) + block(['NEANCHE', 'UN PIATTO'], 900, { y: 90, room: 320 }).html
    + text('Stessi 29 piatti, stessi prezzi. È cambiato tutto il resto.', { y: 425, width: 900, size: 46 })
    + phone('<img src="schermate/pdf.webp" style="left:0;top:112px;width:390px"><div style="inset:0;background:#6b6b6b;z-index:-1"></div>', { x: 65, y: 600, width: 460 })
    + phone(screen('hamburgeria-burger'), { x: 555, y: 600, width: 460 })],
}
