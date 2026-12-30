/** L'attesa prima del lancio: manca l'ultima O, poi si scopre che ha fame. Ogni immagine esiste da post (1350) e da storia (1920). */
import { INK, YELLOW, block, fill, text } from './pezzi'

/** Un morso: un cerchio con il bordo a denti. Va dentro una maschera, o sopra del colore del fondo. */
function bite(x: number, y: number, r: number, color: string, teeth = 11) {
  const tooth = Math.PI * r / teeth * 1.12
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>` + Array.from({ length: teeth * 2 }, (_, i) => {
    const angle = Math.PI / teeth * i + 0.2
    return `<circle cx="${x + Math.cos(angle) * r}" cy="${y + Math.sin(angle) * r}" r="${tooth * (0.86 + 0.18 * ((i * 7) % 3) / 2)}" fill="${color}"/>`
  }).join('')
}
/** Briciole di lettera: pezzetti storti, mai tondi. */
const crumbs = (list: [x: number, y: number, size: number, turn: number][], color: string) => list.map(([x, y, size, turn]) =>
  `<path transform="translate(${x} ${y}) rotate(${turn}) scale(${size / 40})" d="M-19 -9Q-14 -21 1 -18Q20 -19 19 -2Q21 15 5 18Q-9 21 -16 11Q-23 3 -19 -9Z" fill="${color}"/>`).join('')
const layer = (inside: string, height: number) => `<svg viewBox="0 0 1080 ${height}" width="1080" height="${height}" style="position:absolute;left:0;top:0">${inside}</svg>`

/** Il logo senza l'ultima O: resta il suo posto vuoto, con due briciole. */
function missing(height: number) {
  const top = height === 1920 ? 420 : 110
  const logo = block(['CHE', 'MAN', 'GIA', 'MO'], 900, { y: top, room: 900 })
  const last = logo.html.lastIndexOf('<span ')
  const y = top + logo.height
  return fill(YELLOW) + logo.html.slice(0, last) + logo.html.slice(last).replace('style="', 'style="opacity:0;')
    + layer(bite(596, y - 118, 32, YELLOW, 6) + crumbs([[640, y - 20, 44, 12], [716, y - 13, 28, 70]], INK), height)
    + text('Ci manca una O.', { y: y + 62, size: 116, weight: 850 })
}

const DISHES: [string, [string, string][]][] = [
  ['Antipasti', [['Bruschetta al pomodoro', '5'], ['Tagliere della casa', '14'], ['Fiori di zucca', '8']]],
  ['Primi', [['Lasagna al forno', '11'], ['Gnocchi al ragù', '10'], ['Spaghetti alle vongole', '15']]],
  ['Secondi', [['Polpette al sugo', '12'], ['Tagliata e patate', '18'], ['Parmigiana', '10']]],
  ['Dolci', [['Tiramisù', '6'], ['Panna cotta', '5']]],
]
/** Il foglio del menu, 760 × 1080, con il morso in alto a destra. */
function paper(x: number, y: number, tilt: number) {
  let line = 210
  const rows = DISHES.map(([name, dishes]) => {
    line += 62
    const head = `<text x="70" y="${line}" font-size="40" font-weight="800">${name}</text>`
    return head + dishes.map(([dish, price]) => {
      line += 48
      return `<text x="70" y="${line}" font-size="31" font-weight="500">${dish}</text><text x="690" y="${line}" font-size="31" font-weight="700" text-anchor="end">${price}</text>`
    }).join('') + (line += 14, '')
  }).join('')
  return `<g transform="translate(${x} ${y}) rotate(${tilt} 380 540)" fill="${INK}" font-family="Hanken Grotesk"><mask id="morso" maskUnits="userSpaceOnUse" x="-40" y="-40" width="860" height="1200"><rect x="-40" y="-40" width="860" height="1200" fill="#fff"/>${bite(700, 300, 178, '#000')}</mask>
    <g mask="url(#morso)"><rect width="760" height="1080" rx="10" fill="#fff8ea"/><rect x="26" y="26" width="708" height="1028" rx="4" fill="none" stroke="${INK}" stroke-width="5"/>
    <text x="70" y="170" font-size="132" font-family="Che Mangiamo" font-weight="800" style="font-stretch:100%">MENU</text>${rows}</g></g>`
}
const TAIL = 34
function bitten(height: number) {
  const story = height === 1920
  const title = block(['QUALCUNO', 'HA MORSO', 'IL MENU'], 900, { y: story ? 290 : 80, color: YELLOW, room: story ? 500 : 420 })
  // La coda della Q scende sotto la riga: quella dopo si sposta per farle posto.
  const spaced = title.html.replace(/margin-top:(?!0\.)([\d.]+)/, (_, gap) => `margin-top:${+gap + TAIL}`)
  const y = (story ? 290 : 80) + title.height + TAIL + 60
  return fill(INK) + layer(paper(130, y, -5) + crumbs([[958, y + 505, 40, 20], [1000, y + 565, 26, 80], [946, y + 590, 18, 140]], '#fff8ea'), height) + spaced
}

export const teasers: Record<string, string[]> = {
  '20-manca-una-o': [missing(1350)], '20-manca-una-o-storia': [missing(1920)],
  '21-morso': [bitten(1350)], '21-morso-storia': [bitten(1920)],
}
