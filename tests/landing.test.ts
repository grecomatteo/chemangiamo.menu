import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { idealFor, launched, samplePrices, styleOf, styles, venues } from '../app/landing/content'
import { fitLine, lineWidth } from '../app/landing/letters'
import { addressName, signLines, syllables } from '../app/landing/sign'

describe('lettere del marchio', () => {
  it('ogni riga riempie la larghezza, anche mentre si anima', () => {
    for (const line of ['CHE', 'TU', 'I', 'IL TUO MENU', 'CHEMANGIAMO', 'PIZZERIA DA GINO E FIGLI']) {
      for (const weights of [[], [...line].map((_, i) => i % 2 ? 2.6 : 0.5), [1.9]]) {
        expect(lineWidth(fitLine(line, 0.2, weights))).toBeCloseTo(100, 0)
      }
    }
  })
  it('l’altezza della riga non cambia con i pesi', () => {
    expect(fitLine('MENU', 0.2, [3, 1, 1, 1]).height).toBe(fitLine('MENU', 0.2).height)
  })
})

it('non si va online con i prezzi di esempio', () => {
  expect(launched && samplePrices).toBe(false)
})

it.each(styles)('il template $name ha la sua demo e le sue schermate', ({ template, site, image }) => {
  expect(JSON.parse(readFileSync(`clienti/${site}/cliente.json`, 'utf8')).template).toBe(template)
  for (const screen of ['copertina', 'menu']) expect(existsSync(`public/landing/${image}-${screen}.webp`)).toBe(true)
})

it('ogni tipo di locale ha uno stile consigliato e un’alternativa, e ogni stile ha il suo locale', () => {
  for (const { best, other } of venues) {
    expect(styleOf(best) && styleOf(other)).toBeTruthy()
    expect(other).not.toBe(best)
  }
  for (const { template } of styles) expect(venues.some(({ best }) => best === template)).toBe(true)
  expect(idealFor('tinte')).toBe('Ideale per pizzerie e pub.')
})

describe('insegna', () => {
  it('divide in sillabe', () => {
    expect(syllables('MANGIAMO')).toEqual(['MAN', 'GIA', 'MO'])
    expect(syllables('PIZZERIA')).toEqual(['PIZ', 'ZE', 'RIA'])
    expect(syllables('TRATTORIA')).toEqual(['TRAT', 'TO', 'RIA'])
    expect(syllables('OSTERIA')).toEqual(['O', 'STE', 'RIA'])
  })
  it('non perde lettere e accetta nomi strani', () => {
    for (const name of ['Pizzeria da Gino', 'L’Angolo', 'Bar', 'Caffè & Co', 'BRRR', 'a', 'Trattoria dell\'Università', '  ', '寿司']) {
      expect(signLines(name).join('').replace(/ /g, '')).toBe(name.toUpperCase().replace('’', '\'').replace('&', 'E').replace(/[^A-Z0-9È'À]/g, ''))
    }
  })
  it('tiene insieme i nomi comuni', () => {
    expect(signLines('Pizzeria da Gino')).toEqual(['PIZZE', 'RIA', 'DA', 'GINO'])
    expect(signLines('Che Mangiamo')).toEqual(['CHE', 'MAN', 'GIA', 'MO'])
  })
  it('scrive l’indirizzo', () => {
    expect(addressName('Trattoria dell\'Università')).toBe('trattoria-dell-universita')
  })
})
