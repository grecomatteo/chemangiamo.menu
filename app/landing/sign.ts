/** Divide il nome di un locale in righe corte e simili tra loro, come il blocco CHE / MAN / GIA / MO. */

const VOWEL = /[AEIOUÀÈÉÌÒÙ]/
/** Gruppi che in italiano aprono la sillaba: "pa-gli-a", "li-bro". */
const ONSET = /^(?:[BCDFGPTV][LR]|[CG]H|GN|GL|S[BCDFGLMNPQRTV]H?R?|QU)$/

export function syllables(word: string): string[] {
  const parts: string[] = []
  let start = 0
  for (let i = 1; i < word.length; i++) {
    // Si taglia prima delle consonanti che portano alla vocale successiva.
    if (VOWEL.test(word[i]!) || !VOWEL.test(word.slice(start, i))) continue
    const next = word.slice(i).search(VOWEL)
    if (next < 1) continue
    const cluster = word.slice(i, i + next)
    const cut = next === 1 || ONSET.test(cluster) ? i : i + Math.max(1, ONSET.test(cluster.slice(-2)) ? next - 2 : next - 1)
    parts.push(word.slice(start, cut))
    start = cut
    i = cut
  }
  parts.push(word.slice(start))
  return parts
}

/** Lettere, numeri, spazi e apostrofi: il resto non c'è nell'alfabeto del marchio. */
export function signText(name: string): string {
  return name.toUpperCase().replace(/[’`´]/g, '\'').replace(/&/g, ' E ').replace(/[^A-Z0-9ÀÈÉÌÒÙ' ]/g, '').replace(/\s+/g, ' ').trim()
}

export function signLines(name: string): string[] {
  const words = signText(name).split(' ').filter(Boolean)
  const letters = words.join('').length
  // Righe da 3 lettere per i nomi corti, un po' più lunghe per gli altri: il blocco resta quasi quadrato.
  const target = Math.max(3, Math.ceil(Math.sqrt(letters * 1.1) + 0.5))
  const lines: string[] = []
  let previous = ''
  for (const word of words) {
    const parts = word.length > target + 2 ? syllables(word) : [word]
    const chunks = [parts[0]!]
    for (const part of parts.slice(1)) {
      const last = chunks.at(-1)!
      // Una riga di una o due lettere in mezzo a un nome si legge male: meglio una riga un po' più lunga.
      if (last.length + part.length <= target || last.length < 2) chunks[chunks.length - 1] = last + part
      else chunks.push(part)
    }
    const before = lines.at(-1)
    // Parole piccole come "DA" o "IL" stanno con quella vicina, se c'è posto.
    if (before && before === previous && chunks.length === 1 && (word.length < 3 || before.length < 3) && before.length + word.length <= target) lines[lines.length - 1] = `${before} ${chunks.shift()}`
    lines.push(...chunks)
    previous = word
  }
  return lines
}

export function addressName(name: string): string {
  return name.normalize('NFD').replace(/[\u0300-\u036F]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}
