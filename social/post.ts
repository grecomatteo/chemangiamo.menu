/** Post e caroselli, 1080 × 1350. Ogni slide è l'HTML del suo contenuto: si legge come una scaletta. */
import { INK, WHITE, YELLOW, block, fill, phone, photo, screen, text, wordmark } from './pezzi'

const FOTO = '../clienti/'
const DARK_TEXT = '#d9d4ca'

/** Slide di solo testo: titolo pieno in alto, frase in basso. */
function words(lines: string[], body: string, back = YELLOW, sign = false) {
  const ink = back === INK ? YELLOW : INK
  const title = block(lines, 900, { y: 100, color: ink, room: body ? 830 : 980 })
  return fill(back) + title.html
    + text(body, { y: sign ? 190 : 110, bottom: true, width: 860, color: back === INK ? WHITE : INK })
    + (sign ? wordmark(ink === YELLOW ? 'giallo' : 'nero', 360, 90, 100) : '')
}

/** Slide con il telefono che esce dal fondo. */
function shown(lines: string[], body: string, inside: string, { back = WHITE, ink = INK } = {}) {
  const title = block(lines, 900, { y: 100, color: ink, room: 330 })
  const below = 100 + title.height + 36
  return fill(back) + title.html + text(body, { y: below, width: 880, size: 48, color: ink })
    + phone(inside, { x: 260, y: below + 190, width: 560 })
}

/** Consiglio con foto: la foto sopra, la fascia con le parole sotto. */
function tip(number: number, lines: string[], body: string, image: string, focus = '50% 50%', back = YELLOW) {
  const ink = back === INK ? YELLOW : INK
  const title = block(lines, 740, { x: 250, y: 830, color: ink, room: 210 })
  return fill(back) + photo(FOTO + image, { height: 760, focus })
    + block([String(number)], 110, { y: 830, color: ink }).html + title.html
    + text(body, { x: 250, y: 830 + title.height + 34, width: 740, size: 44, color: back === INK ? WHITE : INK })
}

/** Un locale della demo: copertina e menu, sul suo colore. */
function place(lines: string[], body: string, name: string, back: string, ink: string) {
  const title = block(lines, 900, { y: 100, color: ink, room: 250 })
  const y = 100 + title.height + 30
  return fill(back) + title.html + text(body, { y, width: 900, size: 46, color: ink })
    + phone(screen(`${name}-menu`), { x: 545, y: y + 230, width: 470 })
    + phone(screen(`${name}-copertina`), { x: 65, y: y + 170, width: 470 })
}

export const posts: Record<string, string[]> = {
  '01-stasera': [words(['STASERA', 'CHE', 'MANGIAMO?'], 'Se lo chiedono a ogni tavolo.<br>Fai rispondere il menu.', YELLOW, true)],
  '05-sedie': [words(['HAI', 'SCELTO', 'ANCHE LE', 'SEDIE'], 'Poi il menu è un PDF.', INK, true)],
  '09-prezzo': [words(['IL PREZZO', 'È CAMBIATO'], 'Il QR code no.<br>Lo stampi una volta, il menu lo aggiorni quando vuoi.', WHITE, true)],

  '02-carosello-qr': [
    words(['IL QR', 'NON HA', 'COLPE'], 'Il problema è quello che ci trovi dietro.'),
    shown(['UN FOGLIO', 'A4'], 'Dentro uno schermo grande come una mano.', '<img src="schermate/pdf.webp" style="left:0;top:112px;width:390px"><div style="inset:0;background:#6b6b6b;z-index:-1"></div>', { back: WHITE }),
    words(['DUE DITA', 'PER UN', 'PANINO'], 'Allarghi. Ti sposti. Perdi il prezzo.<br>Ricominci.', INK),
    words(['SE DEVO', 'ZOOMARE', 'ORDINO LA', 'SOLITA'], 'Chi fatica a leggere va sul sicuro. E il piatto a cui tieni resta in cucina.'),
    shown(['UN DITO', 'BASTA'], 'Stessi 29 piatti, con le foto e le parole grandi il giusto. Il locale è inventato per la demo.', screen('hamburgeria-burger'), { back: '#1f5b3a', ink: WHITE }),
    words(['MANDALO A', 'CHI HA', 'ANCORA', 'IL PDF'], 'Con affetto.', YELLOW, true),
  ],

  '04-carosello-foto': [
    fill(INK) + photo(`${FOTO}demo-hamburgeria/foto/panmatto.webp`, { y: 0, height: 700, focus: '50% 60%' })
    + block(['FOTO DEI', 'PIATTI COL', 'TELEFONO'], 900, { y: 750, color: YELLOW, room: 400 }).html
    + text('Sei regole. Nessuna attrezzatura.', { y: 90, bottom: true, color: WHITE }),
    tip(1, ['VAI ALLA', 'FINESTRA'], 'Di giorno, con le luci della sala spente. Due luci diverse fanno colori strani.', 'demo-nonna-dritta/foto/penne.webp'),
    tip(2, ['PULISCI', 'L’OBIETTIVO'], 'È stato in tasca tutto il giorno, in una cucina. Si vede.', 'demo-hamburgeria/foto/patatine-ricche.webp', '50% 50%', INK),
    tip(3, ['SCEGLI', 'IL LATO'], 'Hamburger e torte si guardano di fronte. Pizze e piatti piani dall’alto.', 'demo-hamburgeria/foto/triplo.webp'),
    tip(4, ['AVVICINATI'], 'Il piatto riempie la foto. Saliera e mezzo tavolo possono restare fuori.', 'demo-cornicetto/foto/margherita.webp', '50% 50%', INK),
    tip(5, ['SFONDO', 'VUOTO'], 'Un tagliere, un tavolo, una parete. Uno solo, sempre quello: il menu sembrerà fatto in un giorno.', 'demo-hamburgeria/foto/cheesecake.webp'),
    tip(6, ['PRIMA', 'PREPARA'], 'Luce, sfondo e telefono pronti. Il piatto esce per ultimo e lo scatti subito.', 'demo-brinami/foto/cono.webp', '50% 35%', INK),
    words(['SALVALO', 'PER LA', 'PROSSIMA', 'FOTO'], 'Le foto di esempio vengono da Unsplash. Le tue saranno meglio: sono i tuoi piatti.', YELLOW, true),
  ],

  '07-carosello-tre-menu': [
    words(['TRE LOCALI', 'TRE', 'MENU'], 'Copri il nome. Li riconosci lo stesso?'),
    place(['PANMATTO'], 'Hamburgeria. Ventinove voci, tutte in vista.', 'hamburgeria', '#1f5b3a', WHITE),
    place(['BRINAMÌ'], 'Gelateria. Un gusto alla volta, da scorrere come i video della sera.', 'brinami', '#ffb3c8', '#3a0d20'),
    place(['SOTTOSOPRA'], 'Pizzeria. Colori pieni, e la pizza che esce dal bordo.', 'sottosopra', '#f8cf5a', '#2b0d08'),
    words(['IL QUARTO', 'È IL TUO'], 'I tuoi colori, le tue foto, il tuo carattere.<br>Scrivici «menu» in privato e ne parliamo.', INK, true)
    + text('Panmatto, Brinamì e Sottosopra sono locali inventati per la demo.', { y: 40, bottom: true, size: 26, color: DARK_TEXT }),
  ],
}
