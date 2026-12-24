/**
 * The writing for characters and tables, in the keeper's voice: see docs/brand.md.
 * Say only what the quiz measures (docs/model.md): how spending feels, and how far ahead someone plans.
 */

/** Names and titles can change freely: people's results are saved as traits, never as a class. */
export const CLASSES = {
  paladin: {
    name: 'Paladin',
    title: 'Keeper of the Purse',
    description:
      "You know what's in the purse and what it's for. Spending it is the hard part, even on good things. The table's safer with you at it. Just let someone buy you dessert.",
  },
  monk: {
    name: 'Monk',
    title: 'Traveler with One Bag',
    description:
      "Parting with a coin takes you a while, and you don't much care for plans about it either. You're easy company and hard to hurry. When something's worth having, say so out loud. We'd like to see you get it.",
  },
  wizard: {
    name: 'Wizard',
    title: 'Reader of the Ledger',
    description:
      'You like to know what next month holds before it arrives. Spending rarely troubles you either way, so the plan gets to do its job. Leave a little room in it for the night nobody planned.',
  },
  bard: {
    name: 'Bard',
    title: 'Singer by Ear',
    description:
      "You take money as it comes, without much fuss about spending it or keeping it. When the evening changes, you change with it. Ask now and then what next month looks like. It's easier to improvise when you know the tune.",
  },
  rogue: {
    name: 'Rogue',
    title: 'Planner of the Feast',
    description:
      "Spending comes easily to you, and you've usually given it some thought first. You know what you want and when you'll want it. Now and then the coin is out the door before the plan is. Happens to some of my favorite regulars.",
  },
  barbarian: {
    name: 'Barbarian',
    title: 'Buyer of the First Round',
    description:
      "When you want something, you don't hang about, and you'd rather live the evening than plan it. The room is warmer for it. Ask me for the total before the last round. No lecture, just the number.",
  },
} as const

/** What each part of the quiz says, revealed as soon as it's done. */
export const REVEALS = {
  spending: {
    hard: {
      title: 'You feel every coin',
      description: "Paying stings a little, even when the thing is worth it. You're in good company here.",
    },
    between: {
      title: 'Coins come and go',
      description: "Paying doesn't sting much, and it doesn't run away with you either.",
    },
    easy: {
      title: 'The purse opens easily',
      description: "When something looks good, you tend to say yes before counting. You won't hear a sigh from me.",
    },
  },
  planning: {
    ahead: {
      title: "You like to see what's coming",
      description: "You'd rather know next month's plan before next month arrives.",
    },
    byEar: {
      title: 'You take it as it comes',
      description: 'Next month can wait until next month. It leaves you free to change your mind.',
    },
  },
  cards: {
    simple: {
      title: 'A light pocket',
      description: "Two cards at most. I'll pick the ones that do the most work.",
    },
    balanced: {
      title: 'A handful',
      description: 'Up to four. Enough to cover the usual spending without a chart on the wall.',
    },
    everyEdge: {
      title: 'Deal them all',
      description: "Any number, as long as each one earns its place. I'll tell you which to use when.",
    },
  },
} as const

/** What two people make together. Neither partner is ever the problem. */
export const TABLES = {
  quietCorner: {
    name: 'The Quiet Corner',
    description:
      'Spending is hard for both of you, so the good things can wait longer than they need to. Pick one you both want, agree the price, and call it decided.',
  },
  windowSeat: {
    name: 'The Window Seat',
    description:
      "You feel much the same about spending, or close to it. That makes the small choices easy. Check in on the big ones anyway, since it's easy to assume you agree.",
  },
  longTable: {
    name: 'The Long Table',
    description:
      "Spending comes easily to you both, and nobody's reaching for the brakes. Agree on an amount that sends you to talk to each other first. Then enjoy the rest.",
  },
  saltAndHoney: {
    name: 'Salt & Honey',
    description:
      'One of you feels every coin leave, and the other hardly notices. Plenty of couples are built this way. Agree together what counts as a big purchase, and talk before those.',
  },
} as const

/** Read after the table. Keeps both people in the picture, whoever does the planning. */
export const PLANNERS = {
  both: 'You both plan ahead. Compare plans once in a while, in case you have two.',
  one: 'One of you plans ahead. Go over the plan together each month, so you both know where things stand.',
  neither: 'Neither of you plans far ahead. Ten minutes together once a month will do. Pick a day.',
} as const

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
} as const
