import { expect, it } from 'vitest'
import { readPastedMenu } from '../shared/pastedMenu'

const one = (cents: number) => [{ label: '', cents }]

it('legge un menu copiato da un PDF', () => {
  expect(readPastedMenu(`Antipasti
Bruschette ........ € 5,00
Pomodoro, basilico,
origano

PRIMI PIATTI
Orecchiette - cime di rapa e acciughe 11,50
Riso, patate e cozze 13€

Vini:
Primitivo 2019
Negroamaro 2021 18,00`)).toEqual([
    { name: 'Antipasti', items: [{ name: 'Bruschette', description: 'Pomodoro, basilico, origano', prices: one(500) }] },
    { name: 'Primi piatti', items: [
      { name: 'Orecchiette', description: 'cime di rapa e acciughe', prices: one(1150) },
      { name: 'Riso, patate e cozze', description: '', prices: one(1300) },
    ] },
    { name: 'Vini', items: [
      { name: 'Primitivo 2019', description: '', prices: [] },
      { name: 'Negroamaro 2021', description: '', prices: one(1800) },
    ] },
  ])
})

it('accetta un elenco di soli nomi', () => {
  expect(readPastedMenu('# Fritti\nPanzerotto\nPatatine')).toEqual([
    { name: 'Fritti', items: [{ name: 'Panzerotto', description: '', prices: [] }, { name: 'Patatine', description: '', prices: [] }] },
  ])
  expect(readPastedMenu('  \n\n')).toEqual([])
  expect(readPastedMenu('Margherita 7')).toEqual([{ name: 'Menu', items: [{ name: 'Margherita', description: '', prices: one(700) }] }])
})

it('legge più formati sulla stessa riga', () => {
  const item = (line: string) => readPastedMenu(line)[0]!.items[0]!
  expect(item('Patatine fritte Piccola 2,00 - Grande 3,00')).toEqual({ name: 'Patatine fritte', description: '', prices: [{ label: 'Piccola', cents: 200 }, { label: 'Grande', cents: 300 }] })
  expect(item('Aglianico 25 cl € 2,00 / 37,5 cl € 3,00 / 0,75 l € 4,50').prices).toEqual([{ label: '25 cl', cents: 200 }, { label: '37,5 cl', cents: 300 }, { label: '0,75 l', cents: 450 }])
  expect(item('Bufala ..... 8,00 / 10,00')).toEqual({ name: 'Bufala', description: '', prices: [{ label: '', cents: 800 }, { label: '', cents: 1000 }] })
  // Una frase con due importi non è un elenco di formati.
  expect(item('Consegna 2,00 € entro due chilometri dal locale, poi 1,00 €').prices).toHaveLength(1)
})
