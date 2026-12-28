/** I 14 allergeni dell'allegato II del Reg. UE 1169/2011, nell'ordine del regolamento. */
export const ALLERGENS = {
  'glutine': 'Glutine',
  'crostacei': 'Crostacei',
  'uova': 'Uova',
  'pesce': 'Pesce',
  'arachidi': 'Arachidi',
  'soia': 'Soia',
  'latte': 'Latte',
  'frutta-a-guscio': 'Frutta a guscio',
  'sedano': 'Sedano',
  'senape': 'Senape',
  'sesamo': 'Sesamo',
  'solfiti': 'Solfiti',
  'lupini': 'Lupini',
  'molluschi': 'Molluschi',
} as const

export type Allergen = keyof typeof ALLERGENS
export const ALLERGEN_KEYS = Object.keys(ALLERGENS) as [Allergen, ...Allergen[]]

export const TAGS = {
  vegetariano: 'Vegetariano',
  vegano: 'Vegano',
  piccante: 'Piccante',
  surgelato: 'Può contenere prodotti surgelati',
} as const

export type Tag = keyof typeof TAGS
export const TAG_KEYS = Object.keys(TAGS) as [Tag, ...Tag[]]
