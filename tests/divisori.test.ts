import { describe, expect, it } from 'vitest'
import { dividerColors } from '../shared/palette'
import type { Theme } from '../shared/theme'
import { contrast } from '../shared/theme'

describe('colori dei fogli del template divisori', () => {
  const theme = (background: string, text: string, accent: string, fields?: string[]) =>
    ({ colors: { background, text, accent, fields }, fonts: { heading: 'gloock', body: 'archivo' } }) as Theme
  it.each(['#0f5563', '#e8452f', '#ffb55e', '#1f5b3a', '#c2185b', '#111111', '#ffffff'])('con l’accento %s sono cinque, diversi e leggibili', (accent) => {
    for (const themed of [theme('#f6f1e6', '#1b1a22', accent), theme('#10151c', '#f4f6f8', accent)]) {
      const colors = dividerColors(themed)
      expect(new Set(colors.map(({ background }) => background)).size).toBe(5)
      expect(colors[0]!.background).toBe(accent)
      for (const { background, text } of colors) expect(contrast(background, text)).toBeGreaterThanOrEqual(4.5)
    }
  })
  it('usa i colori del locale, se li ha', () => {
    const own = ['#102030', '#ffeeaa', '#cc3344', '#ffffff']
    expect(dividerColors(theme('#ffffff', '#111111', '#cc3344', own)).map(({ background }) => background)).toEqual(own)
  })
})
