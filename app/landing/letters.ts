/**
 * Larghezza delle lettere di che-mangiamo.woff2, in millesimi di corpo, al 100% e al 300% di font-stretch.
 * In mezzo crescono in linea retta. Se il font cambia in marchio/font.py, vanno riletti da lì.
 */
const MID: [number, number] = [539, 1521]
const WIDTHS: Record<string, [number, number]> = {
  'E': [462, 1290], 'È': [462, 1290], 'É': [462, 1290], 'F': [453, 1262], 'G': [554, 1565], 'H': [530, 1493], 'I': [289, 771], 'Ì': [289, 771],
  'J': [482, 1348], 'K': [549, 1550], 'L': [443, 1233], 'M': [674, 1926], 'P': [520, 1464], 'S': [530, 1493], 'T': [501, 1406], 'U': [530, 1493],
  'Ù': [530, 1493], 'W': [674, 1926], 'X': [549, 1550], 'Z': [491, 1377], '1': [366, 1002], '2': [520, 1464], '3': [520, 1464], '4': [530, 1493],
  '5': [520, 1464], '6': [530, 1493], '7': [491, 1377], '8': [530, 1493], '9': [530, 1493],
  ' ': [194, 194], '\'': [222, 222], '’': [222, 222], '.': [222, 222], ',': [222, 222], '!': [251, 251], '?': [511, 1435], '-': [289, 771],
}
/** Spazio vuoto prima della prima lettera e dopo l'ultima, da togliere per arrivare ai bordi. */
export const SIDE = 24
const CAP_HEIGHT = 700

function width(char: string, stretch: number): number {
  const [narrow, wide] = WIDTHS[char] ?? MID
  return narrow + (wide - narrow) * (stretch - 100) / 200
}
const clamp = (value: number) => Math.min(300, Math.max(100, value))

export interface FittedLine {
  /** Corpo del testo e altezza della riga, in centesimi della larghezza del blocco. */
  size: number
  height: number
  letters: { char: string, stretch: number }[]
}

/**
 * Riempie esattamente una riga. `height` è l'altezza voluta rispetto alla larghezza; se anche con le lettere
 * più strette o più larghe la riga non torna, cambia l'altezza. `weights` allarga alcune lettere più di altre.
 */
export function fitLine(line: string, height: number, weights: number[] = []): FittedLine {
  const chars = [...line]
  const total = (stretch: (i: number) => number) => chars.reduce((sum, char, i) => sum + width(char, stretch(i)), -2 * SIDE)
  let size = height * 1000 / CAP_HEIGHT
  // La scelta tra stretto e largo non dipende dai pesi: così la riga non cambia altezza mentre si anima.
  size = Math.min(size, 1000 / total(() => 120))
  size = Math.max(size, 1000 / total(() => 300))

  const target = 1000 / size
  let low = 10
  let high = 900
  for (let step = 0; step < 30; step++) {
    const base = (low + high) / 2
    if (total(i => clamp(base * (weights[i] ?? 1))) > target) high = base
    else low = base
  }
  const letters = chars.map((char, i) => ({ char, stretch: Math.round(clamp(low * (weights[i] ?? 1)) * 100) / 100 }))
  return { size: size * 100, height: size * CAP_HEIGHT / 10, letters }
}

export function lineWidth({ size, letters }: FittedLine): number {
  return (letters.reduce((sum, { char, stretch }) => sum + width(char, stretch), -2 * SIDE)) * size / 1000
}

/** Altezza di un blocco di più righe, in centesimi della sua larghezza. Le righe con un accento chiedono più spazio sopra. */
export function blockHeight(lines: string[], height: number): number {
  return lines.reduce((sum, line, row) => {
    const { size, height: own } = fitLine(line, height)
    return sum + own + (row === 0 ? 0 : size * (ACCENTS.test(line) ? 0.26 : 0.048))
  }, 0)
}
export const ACCENTS = /[ÀÈÉÌÒÙ]/
