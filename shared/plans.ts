/** Come firmiamo il menu: `fascia` è la striscia gialla, `firma` una riga con il logo. */
export type Signature = 'fascia' | 'firma'

/** I pacchetti venduti nella landing. Il pacchetto decide la firma in fondo al menu. */
export const PLANS = {
  'assaggio': { signature: 'fascia' },
  'degustazione': { signature: 'firma' },
  'alla-carta': { signature: 'firma' },
} as const satisfies Record<string, { signature: Signature }>

export type Plan = keyof typeof PLANS
export const PLAN_KEYS = Object.keys(PLANS) as [Plan, ...Plan[]]
