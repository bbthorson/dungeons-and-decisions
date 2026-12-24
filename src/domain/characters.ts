/** The writing for characters and parties. See docs/product-guidelines.md for the voice. */

type Entry = { name: string; tagline: string; description: string }

/** How someone likes to manage money. */
export const CLASSES = {
  wizard: {
    name: 'Wizard',
    tagline: 'The Spreadsheet Sorcerer',
    description:
      "You study every bonus category rotation, track annual fee break-even points, and have opinions about points-per-dollar. You want the mathematically optimal setup and you'll put in the work to run it.",
  },
  rogue: {
    name: 'Rogue',
    tagline: 'The Sign-Up Bonus Hunter',
    description:
      "You live for the churning game — new cards for the welcome bonus, sock-drawer the old ones, repeat. You're comfortable juggling many cards and keeping track of minimum spend deadlines.",
  },
  paladin: {
    name: 'Paladin',
    tagline: 'The Steady Hand',
    description:
      "You want a simple, reliable setup. One or two cards, clear rules, no surprises. You'll follow a strategy consistently — as long as it doesn't require a spreadsheet to remember.",
  },
  bard: {
    name: 'Bard',
    tagline: 'The Experience Chaser',
    description:
      'Points are a means to an end: trips, dinners, concerts, upgrades. You care less about optimal earn rates and more about what the rewards actually unlock. You want a strategy that feeds your lifestyle.',
  },
  barbarian: {
    name: 'Barbarian',
    tagline: 'The Big Swinger',
    description:
      "High spend, low patience. You want premium perks — lounge access, concierge, travel insurance — and you're willing to pay an annual fee for them. You don't want to think about which card to pull out.",
  },
  monk: {
    name: 'Monk',
    tagline: 'The Minimalist',
    description:
      "You're skeptical of credit cards in general. You prefer cash or debit, keep utilization near zero, and only carry a card for the fraud protection. Any strategy needs to be dead simple or you'll opt out.",
  },
} satisfies Record<string, Entry>

/** Financial circumstances. Private: never publish these outside the party. */
export const ORIGINS = {
  ancient: {
    name: 'Ancient',
    tagline: 'Long credit history (10+ years)',
    description:
      "Your credit file goes way back, which means high limits, easy approvals, and access to premium cards. This opens doors that newer borrowers can't walk through yet.",
  },
  merchant: {
    name: 'Merchant',
    tagline: 'Business card access',
    description:
      "You run a business (or side hustle) that qualifies for business credit cards. This effectively doubles your card options — business cards have separate bonuses, higher limits, and don't always hit your personal report.",
  },
  nomad: {
    name: 'Nomad',
    tagline: 'Frequent international spender',
    description:
      "You travel abroad regularly or make purchases in foreign currencies. No-foreign-transaction-fee cards aren't optional for you — they're a baseline requirement. Airline and hotel status matter.",
  },
} satisfies Record<string, Entry>

/** How two people split the work, and so how many cards a loadout may use. */
export const COMPOSITIONS = {
  standard: {
    name: 'The Standard',
    tagline: 'One optimizes, one executes',
    description:
      "The most common setup. One partner actively manages the strategy (picks the cards, tracks the bonuses) while the other follows a simple playbook. The optimizer gets complexity; the executor gets clarity. Recommendations scale to each person's role.",
    maxCards: 4,
  },
  rivalry: {
    name: 'The Rivalry',
    tagline: 'Both partners optimize',
    description:
      'Two engaged optimizers who both want to be involved. The system gives you a more complex, higher-ceiling strategy with complementary card setups. More cards, more categories covered, more rewards — but both of you need to stay on top of it.',
    maxCards: Infinity,
  },
  dualAvoider: {
    name: 'The Dual Avoider',
    tagline: 'Keep it simple for everyone',
    description:
      'Neither partner wants to think hard about this. The system prescribes the simplest possible setup that still meaningfully beats a single catch-all card. Maximum reward for minimum effort and cognitive load.',
    maxCards: 2,
  },
} satisfies Record<string, Entry & { maxCards: number }>
