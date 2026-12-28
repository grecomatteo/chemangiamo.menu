import { expect, it } from 'vitest'
import { readPastedMenu } from '../shared/pastedMenu'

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
    { name: 'Antipasti', items: [{ name: 'Bruschette', description: 'Pomodoro, basilico, origano', cents: 500 }] },
    { name: 'Primi piatti', items: [
      { name: 'Orecchiette', description: 'cime di rapa e acciughe', cents: 1150 },
      { name: 'Riso, patate e cozze', description: '', cents: 1300 },
    ] },
    { name: 'Vini', items: [
      { name: 'Primitivo 2019', description: '', cents: null },
      { name: 'Negroamaro 2021', description: '', cents: 1800 },
    ] },
  ])
})

it('accetta un elenco di soli nomi', () => {
  expect(readPastedMenu('# Fritti\nPanzerotto\nPatatine')).toEqual([
    { name: 'Fritti', items: [{ name: 'Panzerotto', description: '', cents: null }, { name: 'Patatine', description: '', cents: null }] },
  ])
  expect(readPastedMenu('  \n\n')).toEqual([])
  expect(readPastedMenu('Margherita 7')).toEqual([{ name: 'Menu', items: [{ name: 'Margherita', description: '', cents: 700 }] }])
})
