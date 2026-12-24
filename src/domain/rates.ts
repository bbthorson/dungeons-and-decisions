/** Rates are stored in hundredths (150 is 1.5x): atproto records can't hold decimals. */

export const CATEGORIES = {
  dining: 'Dining',
  groceries: 'Groceries',
  travel: 'Travel',
  gas: 'Gas',
  streaming: 'Streaming',
  onlineShopping: 'Online shopping',
} as const

export type Category = keyof typeof CATEGORIES
export const CATEGORY_KEYS = Object.keys(CATEGORIES) as Category[]

export type CardRates = { baseRate: number; categoryRates?: Partial<Record<Category, number>> }

/** Reads what someone typed, like "1.5". Null when blank or not a rate. */
export function parseRate(text: string): number | null {
  const trimmed = text.trim()
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(trimmed)) return null
  const rate = Math.round(Number(trimmed) * 100)
  return rate <= 10_000 ? rate : null
}

export function formatRate(rate: number): string {
  return `${rate / 100}x`
}

/** `other` is everything outside the named categories. */
export function rateFor(card: CardRates, category: Category | 'other'): number {
  return category === 'other' ? card.baseRate : (card.categoryRates?.[category] ?? card.baseRate)
}
