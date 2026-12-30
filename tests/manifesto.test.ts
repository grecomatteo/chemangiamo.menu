import { describe, expect, it } from 'vitest'
import { posterLines } from '../app/templates/manifesto/poster'

const texts = (name: string, split = true) => posterLines(name, 'shrikhand', { split }).map(({ text }) => text)

describe('righe del template manifesto', () => {
  it('spezza tra due sillabe un nome lungo di una parola sola, senza perdere lettere', () => {
    expect(texts('Tirabuio')).toEqual(['Tira', 'buio'])
    for (const name of ['Pinnagialla', 'Mordilungo', 'Università']) expect(texts(name).join('')).toBe(name)
  })
  it('lascia interi i nomi corti, quelli di più parole e i titoli delle categorie', () => {
    expect(texts('Vino')).toEqual(['Vino'])
    expect(texts('Bar dell’Angolo').join(' ')).toBe('Bar dell’Angolo')
    expect(texts('Cocktail', false)).toEqual(['Cocktail'])
  })
  it('divide l’altezza tra le righe: la più corta è la più alta', () => {
    const lines = posterLines('Antipasti freddi', 'shrikhand')
    expect(lines).toHaveLength(2)
    expect(lines.reduce((sum, { style }) => sum + style['--share'], 0)).toBeCloseTo(1)
    expect(lines[1]!.style['--share']).toBeGreaterThan(lines[0]!.style['--share'])
  })
})
