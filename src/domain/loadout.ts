import { CATEGORY_KEYS, type CardRates, type Category, rateFor } from './rates'

export type LoadoutEntry<C> = { category: Category | 'other'; card: C; rate: number }

/**
 * The card to use for each kind of spending, across both partners' cards.
 *
 * Adherence beats perfection: when the best plan needs more than `maxCards`,
 * keep the cards that win the most categories and re-pick from those.
 */
export function buildLoadout<C extends CardRates>(cards: readonly C[], maxCards: number): LoadoutEntry<C>[] {
  const best = pickBest(cards)
  const wins = new Map<C, number>()
  for (const { card } of best) wins.set(card, (wins.get(card) ?? 0) + 1)
  if (wins.size <= maxCards) return best
  const kept = [...wins].sort(([, a], [, b]) => b - a).slice(0, maxCards)
  return pickBest(kept.map(([card]) => card))
}

/** Ties go to the card listed first. */
function pickBest<C extends CardRates>(cards: readonly C[]): LoadoutEntry<C>[] {
  const [first, ...rest] = cards
  if (!first) return []
  return [...CATEGORY_KEYS, 'other' as const].map((category) => {
    const card = rest.reduce((a, b) => (rateFor(b, category) > rateFor(a, category) ? b : a), first)
    return { category, card, rate: rateFor(card, category) }
  })
}
