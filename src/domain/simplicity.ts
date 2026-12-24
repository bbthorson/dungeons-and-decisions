/** How many cards a couple will really juggle. */
export const SIMPLICITY = {
  simple: { label: 'Keep it simple', detail: 'up to 2 cards', maxCards: 2 },
  balanced: { label: 'Balanced', detail: 'up to 4 cards', maxCards: 4 },
  everyEdge: { label: 'Every edge', detail: 'any number of cards', maxCards: Infinity },
} as const

export type Simplicity = keyof typeof SIMPLICITY
export const SIMPLICITY_KEYS = Object.keys(SIMPLICITY) as Simplicity[]

export function toSimplicity(value: string | null): Simplicity | null {
  return SIMPLICITY_KEYS.find((key) => key === value) ?? null
}
