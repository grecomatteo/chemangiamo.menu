import type { Theme } from '../../../shared/theme'
import { contrast } from '../../../shared/theme'

/** Scacchi e prezzo prendono l'accento, se sul bancone si vede; altrimenti lo sfondo del locale. */
export function counterColors({ colors: { background, text, accent } }: Theme) {
  return {
    '--check': contrast(accent, text) >= 1.6 ? accent : background,
    '--price': contrast(accent, text) >= 3 ? accent : background,
  }
}
