import { Card, Character, Party, PartyComposition, SpendingCategory, LoadoutEntry } from '@/types'

const ALL_CATEGORIES: SpendingCategory[] = [
  'dining',
  'groceries',
  'travel',
  'gas',
  'streaming',
  'online_shopping',
  'other',
]

const CATEGORY_LABELS: Record<SpendingCategory, string> = {
  dining: 'Dining',
  groceries: 'Groceries',
  travel: 'Travel',
  gas: 'Gas',
  streaming: 'Streaming',
  online_shopping: 'Online Shopping',
  other: 'Everything Else',
}

/**
 * Returns the effective reward rate for a card in a given category.
 */
function getRate(card: Card, category: SpendingCategory): number {
  return card.rewardRates?.[category] ?? card.baseRate ?? 1
}

/**
 * For each spending category, find the card across all characters
 * that earns the highest rate.
 */
function computeOptimalLoadout(
  characters: Character[],
  party: Party,
): LoadoutEntry[] {
  const allCards = characters.flatMap((c) =>
    c.inventory.map((card) => ({ ...card, ownerName: c.displayName }))
  )

  if (allCards.length === 0) {
    return ALL_CATEGORIES.map((cat) => ({
      category: cat,
      cardId: '',
      cardName: 'No cards yet',
      rate: 0,
      goalName: party.lootGoals[0]?.name,
    }))
  }

  return ALL_CATEGORIES.map((category) => {
    let bestCard = allCards[0]
    let bestRate = getRate(bestCard, category)

    for (const card of allCards.slice(1)) {
      const rate = getRate(card, category)
      if (rate > bestRate) {
        bestRate = rate
        bestCard = card
      }
    }

    return {
      category,
      cardId: bestCard.id,
      cardName: bestCard.name,
      rate: bestRate,
      goalName: party.lootGoals[0]?.name,
    }
  })
}

/**
 * Filters the loadout based on party composition complexity tolerance.
 * - DualAvoider: collapse to at most 2 unique cards
 * - Standard: up to 4 unique cards
 * - Rivalry: full optimization, no limit
 */
function applyComplexityFilter(
  loadout: LoadoutEntry[],
  composition: PartyComposition,
  allCards: Card[],
): LoadoutEntry[] {
  const maxCards =
    composition === PartyComposition.DualAvoider
      ? 2
      : composition === PartyComposition.Standard
        ? 4
        : Infinity

  // Count unique cards used
  const usedCardIds = [...new Set(loadout.map((e) => e.cardId).filter(Boolean))]

  if (usedCardIds.length <= maxCards) return loadout

  // Rank cards by how many categories they're "best" in
  const cardWins = new Map<string, number>()
  for (const entry of loadout) {
    if (!entry.cardId) continue
    cardWins.set(entry.cardId, (cardWins.get(entry.cardId) ?? 0) + 1)
  }

  // Keep only the top N cards
  const topCards = [...cardWins.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxCards)
    .map(([id]) => id)

  const topCardSet = new Set(topCards)

  // For categories where the best card was cut, reassign to the best remaining card
  return loadout.map((entry) => {
    if (topCardSet.has(entry.cardId)) return entry

    // Find best allowed card for this category
    let bestCard: Card | null = null
    let bestRate = 0
    for (const card of allCards) {
      if (!topCardSet.has(card.id)) continue
      const rate = getRate(card, entry.category)
      if (rate > bestRate || !bestCard) {
        bestRate = rate
        bestCard = card
      }
    }

    if (!bestCard) return entry

    return {
      ...entry,
      cardId: bestCard.id,
      cardName: bestCard.name,
      rate: bestRate,
    }
  })
}

/**
 * Main entry point: generates the recommended loadout for a party.
 */
export function generateLoadout(
  characters: Character[],
  party: Party,
): LoadoutEntry[] {
  const optimal = computeOptimalLoadout(characters, party)
  const allCards = characters.flatMap((c) => c.inventory)
  return applyComplexityFilter(optimal, party.composition, allCards)
}

export { ALL_CATEGORIES, CATEGORY_LABELS }
